"""
Database setup and models for SkillVerse AI
Uses SQLite for simplicity - no external database needed
"""
from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime
import os

# Database file path
DATABASE_URL = "sqlite:///./skillverse.db"

# Create engine
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})

# Session maker
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()


class User(Base):
    """User account model."""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    profiles = relationship("StudentProfileDB", back_populates="user")
    analyses = relationship("AnalysisHistory", back_populates="user")


class StudentProfileDB(Base):
    """Saved student profile model."""
    __tablename__ = "student_profiles"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(255), default="My Profile")
    
    # Academic Info
    degree = Column(String(255), default="B.Tech")
    branch = Column(String(255), default="Computer Science")
    year = Column(Integer, default=4)
    target_role = Column(String(255), nullable=True)
    
    # Matching Dataset Features
    cgpa = Column(Float, default=0)
    ssc_percentage = Column(Float, default=0)
    hsc_percentage = Column(Float, default=0)
    degree_percentage = Column(Float, default=0)
    
    # Skills & Scores
    entrance_exam_score = Column(Float, default=0)
    technical_skill_score = Column(Float, default=0)
    soft_skill_score = Column(Float, default=0)
    
    # Experience
    internship_count = Column(Integer, default=0)
    live_projects = Column(Integer, default=0)
    work_experience_months = Column(Integer, default=0)
    certifications = Column(Integer, default=0)
    
    # Other
    attendance_percentage = Column(Float, default=0)
    backlogs = Column(Integer, default=0)
    extracurricular_activities = Column(Boolean, default=False)
    current_skills = Column(JSON, default=list)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="profiles")


class AnalysisHistory(Base):
    """Analysis history for tracking progress over time."""
    __tablename__ = "analysis_history"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    profile_id = Column(Integer, ForeignKey("student_profiles.id"), nullable=True)
    
    # Analysis results
    placement_probability = Column(Float)
    risk_level = Column(String(50))
    confidence_low = Column(Float)
    confidence_high = Column(Float)
    
    # Store full response as JSON
    full_response = Column(JSON)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="analyses")


def init_db():
    """Initialize database tables."""
    Base.metadata.create_all(bind=engine)
    print("Database initialized successfully!")


def get_db():
    """Get database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Initialize database on import
init_db()
