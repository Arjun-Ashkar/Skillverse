import pandas as pd
import numpy as np
import seaborn as sns
import matplotlib.pyplot as plt
from backend.ml_model import PlacementModel
from sklearn.metrics import confusion_matrix, roc_curve, auc, classification_report
import os

# Ensure plots directory exists
os.makedirs("research_plots", exist_ok=True)

# Set style
sns.set_theme(style="whitegrid")
plt.rcParams['figure.figsize'] = (10, 6)
plt.rcParams['font.size'] = 12

print("Initializing Model and Loading Data...")
model_wrapper = PlacementModel()
X, y = model_wrapper.load_and_prepare_data()

# Check if model is trained, if not train it
if not model_wrapper.is_trained:
    print("Training model...")
    model_wrapper.train()

# Get the internal classifier
clf = model_wrapper.model

print("Generating Feature Importance Plot...")
# 1. Feature Importance
importances = model_wrapper.feature_importances
feature_names = list(importances.keys())
feature_values = list(importances.values())

# Sort
sorted_idx = np.argsort(feature_values)[::-1]
sorted_names = [feature_names[i] for i in sorted_idx]
sorted_values = [feature_values[i] for i in sorted_idx]

plt.figure(figsize=(12, 8))
sns.barplot(x=sorted_values, y=sorted_names, palette="viridis")
plt.title("Feature Importance for Placement Prediction", fontsize=16)
plt.xlabel("Importance Score")
plt.ylabel("Features")
plt.tight_layout()
plt.savefig("research_plots/01_feature_importance.png")
print("Saved 01_feature_importance.png")

# 2. Confusion Matrix & ROC
from sklearn.model_selection import train_test_split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

# We need to scale X_test as the model expects scaled data usually, but the pipeline handle it? 
# The PlacementModel scales internally in predict() but exposes raw referenced model.
# Let's use the internal scaler manually for correctness with raw sklearn model
scaler = model_wrapper.scaler
X_test_scaled = scaler.transform(X_test)

y_pred = clf.predict(X_test_scaled)
y_prob = clf.predict_proba(X_test_scaled)[:, 1]

# Confusion Matrix
cm = confusion_matrix(y_test, y_pred)
plt.figure(figsize=(8, 6))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', cbar=False)
plt.title("Confusion Matrix", fontsize=16)
plt.xlabel("Predicted")
plt.ylabel("Actual")
plt.savefig("research_plots/02_confusion_matrix.png")
print("Saved 02_confusion_matrix.png")

# ROC Curve
fpr, tpr, _ = roc_curve(y_test, y_prob)
roc_auc = auc(fpr, tpr)

plt.figure(figsize=(8, 8))
plt.plot(fpr, tpr, color='darkorange', lw=2, label=f'ROC curve (area = {roc_auc:.2f})')
plt.plot([0, 1], [0, 1], color='navy', lw=2, linestyle='--')
plt.xlim([0.0, 1.0])
plt.ylim([0.0, 1.05])
plt.xlabel('False Positive Rate')
plt.ylabel('True Positive Rate')
plt.title('Receiver Operating Characteristic (ROC)', fontsize=16)
plt.legend(loc="lower right")
plt.savefig("research_plots/03_roc_curve.png")
print("Saved 03_roc_curve.png")

# 3. Distribution of Placement Probabilities
plt.figure(figsize=(10, 6))
sns.histplot(y_prob, bins=20, kde=True, color="purple")
plt.title("Distribution of Predicted Placement Probabilities", fontsize=16)
plt.xlabel("Probability of Placement")
plt.ylabel("Count of Students")
plt.axvline(0.5, color='r', linestyle='--', label='Decision Threshold')
plt.legend()
plt.savefig("research_plots/04_probability_dist.png")
print("Saved 04_probability_dist.png")

# 4. Correlation Heatmap
plt.figure(figsize=(12, 10))
corr = X.corr()
mask = np.triu(np.ones_like(corr, dtype=bool))
sns.heatmap(corr, mask=mask, cmap='coolwarm', vmax=.3, center=0,
            square=True, linewidths=.5, cbar_kws={"shrink": .5})
plt.title("Feature Correlation Matrix", fontsize=16)
plt.tight_layout()
plt.savefig("research_plots/05_correlation_matrix.png")
print("Saved 05_correlation_matrix.png")

print("All research plots generated in 'research_plots' directory.")
