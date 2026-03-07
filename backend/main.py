"""
SkillVerse AI - FastAPI Backend
Career Intelligence System for Student Placement Readiness Assessment
"""
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from sqlalchemy.orm import Session
from typing import List, Optional

from web_search import search_courses as web_search_courses
from schemas import StudentProfile, PredictionResponse, PlacementSummary
from ml_model import placement_model
from recommendation_engine import recommendation_engine
from database import get_db, init_db, User, StudentProfileDB, AnalysisHistory
from auth import (
    UserCreate, UserLogin, UserResponse, TokenResponse,
    create_user, authenticate_user, create_access_token,
    get_current_user, get_optional_user
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load model on startup."""
    print("Loading placement prediction model...")
    placement_model.load()
    print("Model loaded successfully!")
    yield
    print("Shutting down...")


app = FastAPI(
    title="SkillVerse AI",
    description="Career Intelligence System for Student Placement Readiness Assessment",
    version="1.0.0",
    lifespan=lifespan
)

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "app": "SkillVerse AI",
        "version": "1.0.0"
    }


@app.get("/health")
async def health():
    """Health check for monitoring."""
    return {"status": "ok", "model_loaded": placement_model.is_trained}


@app.post("/predict", response_model=PredictionResponse)
async def predict_placement(student: StudentProfile):
    """
    Predict placement probability and generate recommendations.
    
    Returns comprehensive placement readiness assessment including:
    - Placement probability with confidence interval
    - Risk level classification
    - Explainable AI insights (SHAP-style)
    - Skill improvement recommendations
    - Job and company guidance
    - Adaptive improvement roadmap
    - Course recommendations
    """
    try:
        # Prepare student data dict
        student_data = {
            'cgpa': student.cgpa,
            'ssc_percentage': student.ssc_percentage,
            'hsc_percentage': student.hsc_percentage,
            'degree_percentage': student.degree_percentage,
            'entrance_exam_score': student.entrance_exam_score,
            'technical_skill_score': student.technical_skill_score,
            'soft_skill_score': student.soft_skill_score,
            'internship_count': student.internship_count,
            'live_projects': student.live_projects,
            'work_experience_months': student.work_experience_months,
            'certifications': student.certifications,
            'attendance_percentage': student.attendance_percentage,
            'backlogs': student.backlogs,
            'extracurricular_activities': student.extracurricular_activities,
            'current_skills': student.current_skills,
            'target_role': student.target_role
        }
        
        # Get ML prediction
        prediction = placement_model.predict(student_data)
        
        probability = prediction['probability']
        ci_low, ci_high = prediction['confidence_interval']
        risk_level = prediction['risk_level']
        shap_contributions = prediction['shap_contributions']
        
        # Generate explainable insights
        explainable_insights = []
        for contrib in shap_contributions[:8]:  # Top 8 factors
            if contrib['impact'] != 'neutral':
                if contrib['impact'] == 'positive':
                    explanation = f"Your {contrib['factor'].lower()} ({contrib['value']}) is above the benchmark for placed students ({contrib['benchmark']:.1f}), positively contributing to your placement chances."
                else:
                    explanation = f"Your {contrib['factor'].lower()} ({contrib['value']}) is below the benchmark for placed students ({contrib['benchmark']:.1f}), reducing your placement probability."
                
                explainable_insights.append({
                    'factor': contrib['factor'],
                    'impact': contrib['impact'],
                    'explanation': explanation,
                    'contribution': contrib['contribution']
                })
        
        # Generate skill recommendations
        skill_recommendations = recommendation_engine.generate_skill_recommendations(
            student_data, shap_contributions
        )
        
        # Generate job guidance
        job_guidance = recommendation_engine.generate_job_guidance(
            probability, risk_level, student_data
        )
        
        # Generate adaptive roadmap
        weak_areas = [c for c in shap_contributions if c['impact'] == 'negative']
        roadmap = recommendation_engine.generate_roadmap(
            risk_level, weak_areas, student_data
        )
        
        # Generate course recommendations
        course_recommendations = recommendation_engine.generate_course_recommendations(
            shap_contributions, student_data
        )
        
        # Final guidance message
        if risk_level == "Low":
            final_guidance = f"With a {probability*100:.0f}% placement readiness score, you have a strong profile. Focus on interview preparation and target your dream companies. Your fundamentals are solid - now polish your presentation skills."
        elif risk_level == "Medium":
            final_guidance = f"With a {probability*100:.0f}% placement readiness score, you are on the right track but need focused improvement. Address the skill gaps identified above and follow the roadmap consistently. You can significantly improve your chances with 4-6 weeks of dedicated preparation."
        else:
            final_guidance = f"With a {probability*100:.0f}% placement readiness score, you need immediate action on fundamental areas. Don't be discouraged - many students have improved from this position. Focus on clearing backlogs, building projects, and practicing DSA daily. Follow the 8-week roadmap rigorously."
        
        return PredictionResponse(
            placement_summary=PlacementSummary(
                placement_probability=f"{probability*100:.1f}%",
                placement_probability_raw=probability*100,
                confidence_interval=f"±{(ci_high-ci_low)/2*100:.1f}%",
                risk_level=risk_level
            ),
            explainable_insights=explainable_insights,
            skill_improvement_recommendations=skill_recommendations or [],
            job_and_company_guidance=job_guidance,
            adaptive_roadmap=roadmap,
            course_recommendations=course_recommendations,
            final_guidance=final_guidance
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")


@app.get("/benchmarks")
async def get_benchmarks():
    """Get placement benchmarks derived from the dataset."""
    try:
        benchmarks = placement_model.get_benchmarks()
        return {
            "benchmarks": benchmarks,
            "description": "These benchmarks represent statistics from students who got placed in the dataset."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get benchmarks: {str(e)}")


from fastapi import UploadFile, File
import tempfile
import os
from resume_parser import resume_parser


@app.post("/upload-resume")
async def upload_resume(file: UploadFile = File(...)):
    """
    Upload a resume (PDF/DOCX) and extract student profile information.
    """
    # Validate file type
    allowed_types = ['.pdf', '.docx', '.doc']
    file_ext = os.path.splitext(file.filename)[1].lower()
    
    if file_ext not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type. Allowed: {', '.join(allowed_types)}"
        )
    
    try:
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=file_ext) as tmp:
            content = await file.read()
            tmp.write(content)
            tmp_path = tmp.name
        
        # Parse resume
        extracted_data = resume_parser.parse_resume(tmp_path)
        
        # Clean up temp file
        os.unlink(tmp_path)
        
        return {
            "success": True,
            "message": f"Successfully extracted data from {file.filename}",
            "extracted_profile": extracted_data
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse resume: {str(e)}")


# ==================== Authentication Endpoints ====================

@app.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user."""
    user = create_user(db, user_data)
    token = create_access_token(user.id, user.email)
    return TokenResponse(
        access_token=token,
        user=UserResponse.model_validate(user)
    )


@app.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin, db: Session = Depends(get_db)):
    """Login and get access token."""
    user = authenticate_user(db, credentials.email, credentials.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = create_access_token(user.id, user.email)
    return TokenResponse(
        access_token=token,
        user=UserResponse.model_validate(user)
    )


@app.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    """Get current logged-in user."""
    return UserResponse.model_validate(current_user)


# ==================== Profile Management Endpoints ====================

from pydantic import BaseModel

class SaveProfileRequest(BaseModel):
    """Request to save a profile."""
    name: str = "My Profile"
    profile: StudentProfile


class ProfileResponse(BaseModel):
    """Saved profile response."""
    id: int
    name: str
    cgpa: float
    created_at: str
    
    class Config:
        from_attributes = True


@app.post("/profiles/save")
async def save_profile(
    request: SaveProfileRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Save a student profile for the current user."""
    try:
        profile_data = request.profile.model_dump()
        
        # Check if user already has a profile with this name — update instead of creating duplicate
        existing = db.query(StudentProfileDB).filter(
            StudentProfileDB.user_id == current_user.id,
            StudentProfileDB.name == request.name
        ).first()
        
        if existing:
            for key, value in profile_data.items():
                if hasattr(existing, key):
                    setattr(existing, key, value)
            db.commit()
            db.refresh(existing)
            profile_id = existing.id
        else:
            db_profile = StudentProfileDB(
                user_id=current_user.id,
                name=request.name,
                **profile_data
            )
            db.add(db_profile)
            db.commit()
            db.refresh(db_profile)
            profile_id = db_profile.id
        
        return {
            "success": True,
            "message": "Profile saved successfully",
            "profile_id": profile_id
        }
    except Exception as e:
        db.rollback()
        print(f"Error saving profile: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to save profile: {str(e)}")


@app.get("/profiles")
async def get_profiles(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all saved profiles for current user."""
    profiles = db.query(StudentProfileDB).filter(
        StudentProfileDB.user_id == current_user.id
    ).order_by(StudentProfileDB.created_at.desc()).all()
    
    return {
        "profiles": [
            {
                "id": p.id,
                "name": p.name,
                "cgpa": p.cgpa,
                "technical_skill_score": p.technical_skill_score,
                "created_at": p.created_at.isoformat()
            }
            for p in profiles
        ]
    }


@app.get("/profiles/latest")
async def get_latest_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get the most recent saved profile for current user in a single call."""
    profile = db.query(StudentProfileDB).filter(
        StudentProfileDB.user_id == current_user.id
    ).order_by(StudentProfileDB.created_at.desc()).first()

    if not profile:
        return {"profile": None}

    return {
        "profile": {
            "id": profile.id,
            "name": profile.name,
            "degree": profile.degree,
            "branch": profile.branch,
            "year": profile.year,
            "target_role": profile.target_role,
            "cgpa": profile.cgpa,
            "ssc_percentage": profile.ssc_percentage,
            "hsc_percentage": profile.hsc_percentage,
            "degree_percentage": profile.degree_percentage,
            "entrance_exam_score": profile.entrance_exam_score,
            "technical_skill_score": profile.technical_skill_score,
            "soft_skill_score": profile.soft_skill_score,
            "internship_count": profile.internship_count,
            "live_projects": profile.live_projects,
            "work_experience_months": profile.work_experience_months,
            "certifications": profile.certifications,
            "attendance_percentage": profile.attendance_percentage,
            "backlogs": profile.backlogs,
            "extracurricular_activities": profile.extracurricular_activities,
            "current_skills": profile.current_skills or [],
        }
    }


@app.get("/profiles/{profile_id}")
async def get_profile(
    profile_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific saved profile."""
    profile = db.query(StudentProfileDB).filter(
        StudentProfileDB.id == profile_id,
        StudentProfileDB.user_id == current_user.id
    ).first()
    
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    return {
        "id": profile.id,
        "name": profile.name,
        "degree": profile.degree,
        "branch": profile.branch,
        "year": profile.year,
        "target_role": profile.target_role,
        "cgpa": profile.cgpa,
        "ssc_percentage": profile.ssc_percentage,
        "hsc_percentage": profile.hsc_percentage,
        "degree_percentage": profile.degree_percentage,
        "entrance_exam_score": profile.entrance_exam_score,
        "technical_skill_score": profile.technical_skill_score,
        "soft_skill_score": profile.soft_skill_score,
        "internship_count": profile.internship_count,
        "live_projects": profile.live_projects,
        "work_experience_months": profile.work_experience_months,
        "certifications": profile.certifications,
        "attendance_percentage": profile.attendance_percentage,
        "backlogs": profile.backlogs,
        "extracurricular_activities": profile.extracurricular_activities,
        "current_skills": profile.current_skills or [],
        "created_at": profile.created_at.isoformat()
    }


@app.delete("/profiles/{profile_id}")
async def delete_profile(
    profile_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a saved profile."""
    profile = db.query(StudentProfileDB).filter(
        StudentProfileDB.id == profile_id,
        StudentProfileDB.user_id == current_user.id
    ).first()
    
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    db.delete(profile)
    db.commit()
    return {"success": True, "message": "Profile deleted"}


# ==================== Analysis History Endpoints ====================

@app.get("/history")
async def get_analysis_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get analysis history for current user."""
    history = db.query(AnalysisHistory).filter(
        AnalysisHistory.user_id == current_user.id
    ).order_by(AnalysisHistory.created_at.desc()).limit(20).all()
    
    return {
        "history": [
            {
                "id": h.id,
                "placement_probability": h.placement_probability,
                "risk_level": h.risk_level,
                "created_at": h.created_at.isoformat()
            }
            for h in history
        ]
    }


# ==================== Web Search / Interview Endpoints ====================

from web_search import generate_interview_questions

@app.get("/interview/generate")
async def get_interview_questions(role: str, count: int = 3):
    """
    Generate real-time interview questions for a specific role.
    """
    try:
        questions = generate_interview_questions(role, count)
        return {
            "role": role,
            "questions": questions
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate questions: {str(e)}")

class CourseSearchRequest(BaseModel):
    query: str

@app.post("/courses/search")
async def search_courses(request: CourseSearchRequest):
    """
    Search for free courses and learning resources.
    """
    try:
        if not request.query:
            raise HTTPException(status_code=400, detail="Query is required")
            
        print(f"Searching courses for: {request.query}")
        courses = web_search_courses(request.query)
        return {"courses": courses}
    except Exception as e:
        print(f"Error searching courses: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)


