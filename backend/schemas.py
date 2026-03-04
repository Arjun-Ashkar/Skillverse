"""
Pydantic schemas for request/response validation.
"""
from pydantic import BaseModel, Field
from typing import List, Optional


class StudentProfile(BaseModel):
    """Input student profile for prediction."""
    # Academic Info
    degree: Optional[str] = Field(default="B.Tech", description="Degree type")
    branch: Optional[str] = Field(default="Computer Science", description="Branch/Department")
    year: Optional[int] = Field(default=4, description="Current year of study")
    
    # Core Features (matching dataset)
    cgpa: float = Field(..., ge=0, le=10, description="CGPA on 10-point scale")
    ssc_percentage: float = Field(default=70.0, ge=0, le=100, description="10th percentage")
    hsc_percentage: float = Field(default=70.0, ge=0, le=100, description="12th percentage")
    degree_percentage: float = Field(default=70.0, ge=0, le=100, description="Degree percentage")
    entrance_exam_score: float = Field(default=50.0, ge=0, le=100, description="Entrance exam score")
    technical_skill_score: float = Field(..., ge=0, le=100, description="Technical skills score")
    soft_skill_score: float = Field(..., ge=0, le=100, description="Soft/Communication skills score")
    internship_count: int = Field(..., ge=0, description="Number of internships")
    live_projects: int = Field(..., ge=0, description="Number of live projects")
    work_experience_months: int = Field(default=0, ge=0, description="Work experience in months")
    certifications: int = Field(default=0, ge=0, description="Number of certifications")
    attendance_percentage: float = Field(default=75.0, ge=0, le=100, description="Attendance percentage")
    backlogs: int = Field(..., ge=0, description="Number of backlogs")
    extracurricular_activities: bool = Field(default=False, description="Has extracurricular activities")
    
    # Additional context
    current_skills: List[str] = Field(default=[], description="List of current skills")
    target_role: Optional[str] = Field(default=None, description="Target job role")


class ExplainableInsight(BaseModel):
    """Single explainable insight from SHAP."""
    factor: str
    impact: str  # "positive" or "negative"
    explanation: str
    contribution: float


class SkillRecommendation(BaseModel):
    """Skill improvement recommendation."""
    skill: str
    current_status: str
    recommended_action: str
    expected_benefit: str


class JobGuidance(BaseModel):
    """Job and company guidance."""
    suitable_roles: List[str]
    suitable_company_types: List[str]
    application_advice: str


class WeeklyPlan(BaseModel):
    """Weekly roadmap plan."""
    focus: str
    tasks: List[str]
    resources: List[str]


class AdaptiveRoadmap(BaseModel):
    """Adaptive improvement roadmap."""
    duration: str
    weekly_plan: dict


class CourseRecommendation(BaseModel):
    """Course/certification recommendation."""
    course_name: str
    skills_covered: List[str]
    difficulty: str
    placement_relevance: str
    url: Optional[str] = None
    platform: Optional[str] = None


class PlacementSummary(BaseModel):
    """Placement prediction summary."""
    placement_probability: str
    placement_probability_raw: float = Field(..., description="Raw probability value 0-100")
    confidence_interval: str
    risk_level: str


class PredictionResponse(BaseModel):
    """Complete prediction response."""
    placement_summary: PlacementSummary
    explainable_insights: List[ExplainableInsight]
    skill_improvement_recommendations: List[SkillRecommendation]
    job_and_company_guidance: JobGuidance
    adaptive_roadmap: AdaptiveRoadmap
    course_recommendations: List[CourseRecommendation]
    final_guidance: str
