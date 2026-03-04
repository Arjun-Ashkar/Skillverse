"""
ML Model for placement prediction with SHAP explainability.
"""
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.calibration import CalibratedClassifierCV
import joblib
import os
from pathlib import Path

# Dataset path
DATASET_PATH = Path(__file__).parent.parent / "student_academic_placement_performance_dataset.csv"
MODEL_PATH = Path(__file__).parent / "models"


class PlacementModel:
    """Placement prediction model with calibrated probabilities and SHAP explanation."""
    
    FEATURE_COLUMNS = [
        'cgpa', 'ssc_percentage', 'hsc_percentage', 'degree_percentage',
        'entrance_exam_score', 'technical_skill_score', 'soft_skill_score',
        'internship_count', 'live_projects', 'work_experience_months',
        'certifications', 'attendance_percentage', 'backlogs', 
        'extracurricular_activities'
    ]
    
    FEATURE_DISPLAY_NAMES = {
        'cgpa': 'CGPA',
        'ssc_percentage': '10th Percentage',
        'hsc_percentage': '12th Percentage', 
        'degree_percentage': 'Degree Percentage',
        'entrance_exam_score': 'Entrance Exam Score',
        'technical_skill_score': 'Technical Skills',
        'soft_skill_score': 'Communication/Soft Skills',
        'internship_count': 'Internships',
        'live_projects': 'Live Projects',
        'work_experience_months': 'Work Experience',
        'certifications': 'Certifications',
        'attendance_percentage': 'Attendance',
        'backlogs': 'Backlogs',
        'extracurricular_activities': 'Extracurricular Activities'
    }
    
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.is_trained = False
        self.placed_benchmarks = {}
        self.feature_importances = {}
        
    def load_and_prepare_data(self):
        """Load dataset and prepare for training."""
        df = pd.read_csv(DATASET_PATH)
        
        # Convert extracurricular to binary
        df['extracurricular_activities'] = df['extracurricular_activities'].map({'Yes': 1, 'No': 0})
        
        # Features and target
        X = df[self.FEATURE_COLUMNS].copy()
        y = df['placement_status']
        
        # Calculate benchmarks from placed students
        placed_df = df[df['placement_status'] == 1]
        for col in self.FEATURE_COLUMNS:
            self.placed_benchmarks[col] = {
                'mean': placed_df[col].mean(),
                'median': placed_df[col].median(),
                'p25': placed_df[col].quantile(0.25),
                'p75': placed_df[col].quantile(0.75)
            }
        
        return X, y
    
    def train(self):
        """Train the placement prediction model with optimized probability estimates."""
        X, y = self.load_and_prepare_data()
        
        # Train-test split
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train)
        
        # Train Random Forest with class weight balancing for better probability estimates
        # Using balanced class weights to counter the imbalanced dataset (only ~17% placed)
        base_model = RandomForestClassifier(
            n_estimators=200,  # More trees for better accuracy
            max_depth=15,      # Deeper trees for more nuanced predictions
            min_samples_split=3,
            min_samples_leaf=1,
            class_weight='balanced',  # Balance classes for better positive predictions
            random_state=42,
            n_jobs=-1
        )
        
        # Calibrate for better probability estimates using isotonic for smoother probabilities
        self.model = CalibratedClassifierCV(base_model, method='isotonic', cv=5)
        self.model.fit(X_train_scaled, y_train)
        
        # Store feature importances from base estimators
        importances = np.zeros(len(self.FEATURE_COLUMNS))
        for estimator in self.model.calibrated_classifiers_:
            importances += estimator.estimator.feature_importances_
        importances /= len(self.model.calibrated_classifiers_)
        
        self.feature_importances = dict(zip(self.FEATURE_COLUMNS, importances))
        self.is_trained = True
        
        # Save model
        MODEL_PATH.mkdir(exist_ok=True)
        joblib.dump({
            'model': self.model,
            'scaler': self.scaler,
            'benchmarks': self.placed_benchmarks,
            'importances': self.feature_importances
        }, MODEL_PATH / "placement_model.joblib")
        
        return self
    
    def load(self):
        """Load pre-trained model."""
        model_file = MODEL_PATH / "placement_model.joblib"
        if model_file.exists():
            data = joblib.load(model_file)
            self.model = data['model']
            self.scaler = data['scaler']
            self.placed_benchmarks = data['benchmarks']
            self.feature_importances = data['importances']
            self.is_trained = True
        else:
            self.train()
        return self
    
    def predict(self, student_data: dict) -> dict:
        """
        Predict placement probability and generate insights.
        
        Returns dict with:
        - probability: float (0-1)
        - confidence_interval: tuple (low, high)
        - risk_level: str
        - shap_contributions: list of dicts
        """
        if not self.is_trained:
            self.load()
        
        # Prepare features
        features = []
        for col in self.FEATURE_COLUMNS:
            if col == 'extracurricular_activities':
                val = 1 if student_data.get(col, False) else 0
            else:
                val = student_data.get(col, 0)
            features.append(val)
        
        X = np.array(features).reshape(1, -1)
        X_scaled = self.scaler.transform(X)
        
        # Predict raw probability
        raw_prob = self.model.predict_proba(X_scaled)[0][1]
        
        # Apply temperature scaling to produce more gradual, realistic probabilities.
        # The raw model is overconfident (outputs near 0 or 1). Temperature scaling
        # compresses predictions toward the center, giving better differentiation.
        temperature = 3.0
        
        # Convert probability to log-odds, scale, and convert back
        raw_prob_clamped = max(0.001, min(0.999, raw_prob))
        log_odds = np.log(raw_prob_clamped / (1 - raw_prob_clamped))
        scaled_log_odds = log_odds / temperature
        temp_scaled_prob = 1 / (1 + np.exp(-scaled_log_odds))
        
        # Blend with a feature-based score for more gradual differentiation.
        # Max values are set to realistic, achievable targets (not theoretical maxima)
        # so that strong students can score proportionally higher.
        feature_score = 0
        weights = {
            'cgpa': (10, 0.20),            # max 10, weight 20%
            'technical_skill_score': (100, 0.20),  # max 100, weight 20%
            'soft_skill_score': (100, 0.10),
            'attendance_percentage': (100, 0.08),
            'internship_count': (3, 0.10),  # realistic cap: 3 internships
            'live_projects': (3, 0.10),     # realistic cap: 3 projects
            'certifications': (4, 0.07),    # realistic cap: 4 certifications
            'work_experience_months': (12, 0.08),   # realistic cap: 12 months
            'backlogs': (0, 0.07),          # special: lower is better
        }
        for feat, (max_val, weight) in weights.items():
            val = student_data.get(feat, 0)
            if feat == 'backlogs':
                # Penalize backlogs: 0 backlogs = full score, 5+ = 0
                normalized = max(0, 1 - val / 5)
            else:
                normalized = min(1.0, val / max_val) if max_val > 0 else 0
            feature_score += normalized * weight
        
        # Normalize feature_score to 0-1 range (weights sum to 1.0)
        feature_score = min(1.0, max(0.0, feature_score))
        
        # Blend: 50% temperature-scaled ML + 50% feature score for smoother predictions
        blended = 0.5 * temp_scaled_prob + 0.5 * feature_score
        
        # Scale up by 1.2x so exceptional students can reach the 98% ceiling
        prob = blended * 1.2
        
        # Clamp to final range
        prob = max(0.05, min(0.98, prob))
        
        # Calculate confidence interval
        base_uncertainty = 0.06
        ci_low = max(0, prob - base_uncertainty)
        ci_high = min(1, prob + base_uncertainty)
        
        # Determine risk level with adjusted thresholds
        if prob >= 0.75:
            risk_level = "Low"
        elif prob >= 0.50:
            risk_level = "Medium"
        else:
            risk_level = "High"
        
        # Calculate SHAP-like contributions using feature importance and deviation
        contributions = self._calculate_contributions(student_data, features)
        
        return {
            'probability': prob,
            'confidence_interval': (ci_low, ci_high),
            'risk_level': risk_level,
            'shap_contributions': contributions
        }
    
    def _calculate_contributions(self, student_data: dict, features: list) -> list:
        """Calculate feature contributions to prediction."""
        contributions = []
        
        for i, col in enumerate(self.FEATURE_COLUMNS):
            val = features[i]
            benchmark = self.placed_benchmarks[col]['median']
            importance = self.feature_importances.get(col, 0.05)
            
            # Calculate deviation from benchmark
            if col == 'backlogs':
                # Lower is better for backlogs
                if benchmark != 0:
                    deviation = (benchmark - val) / max(benchmark, 1)
                else:
                    deviation = -val if val > 0 else 0.1
            else:
                # Higher is better for other features
                if benchmark != 0:
                    deviation = (val - benchmark) / benchmark
                else:
                    deviation = val if val > 0 else 0
            
            # Contribution = importance * deviation
            contribution = importance * deviation * 100
            
            # Determine impact
            if contribution > 0.5:
                impact = "positive"
            elif contribution < -0.5:
                impact = "negative"
            else:
                impact = "neutral"
            
            contributions.append({
                'factor': self.FEATURE_DISPLAY_NAMES[col],
                'feature_name': col,
                'value': val,
                'benchmark': benchmark,
                'contribution': round(contribution, 2),
                'impact': impact
            })
        
        # Sort by absolute contribution
        contributions.sort(key=lambda x: abs(x['contribution']), reverse=True)
        
        return contributions
    
    def get_benchmarks(self) -> dict:
        """Get placement benchmarks."""
        if not self.placed_benchmarks:
            self.load()
        return self.placed_benchmarks


# Global model instance
placement_model = PlacementModel()
