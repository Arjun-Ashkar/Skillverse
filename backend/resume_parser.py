"""
Resume Parser Module
Extracts relevant information from PDF/DOCX resumes
"""
import re
from typing import Dict, List, Optional
from pathlib import Path

try:
    import pdfplumber
except ImportError:
    pdfplumber = None

try:
    from docx import Document
except ImportError:
    Document = None


# Skill keywords to look for in resumes
TECHNICAL_SKILLS = {
    'programming': ['python', 'java', 'javascript', 'c++', 'c#', 'typescript', 'golang', 'ruby', 'php', 'kotlin', 'swift'],
    'web': ['html', 'css', 'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask', 'spring boot'],
    'data': ['sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'pandas', 'numpy', 'tensorflow', 'pytorch', 'machine learning', 'data science'],
    'cloud': ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'ci/cd', 'devops', 'terraform'],
    'tools': ['git', 'github', 'linux', 'jira', 'agile', 'scrum', 'rest api', 'graphql']
}

SOFT_SKILLS = ['leadership', 'communication', 'teamwork', 'problem solving', 'analytical', 'presentation', 'management', 'collaboration']

# Degree patterns
DEGREE_PATTERNS = {
    'btech': r'b\.?tech|bachelor.*?technology',
    'be': r'b\.?e\.?|bachelor.*?engineering',
    'bsc': r'b\.?sc|bachelor.*?science',
    'mtech': r'm\.?tech|master.*?technology',
    'mca': r'm\.?c\.?a|master.*?computer.*?application',
    'bca': r'b\.?c\.?a|bachelor.*?computer.*?application',
    'mba': r'm\.?b\.?a|master.*?business'
}

# Branch/specialization patterns
BRANCH_PATTERNS = [
    'computer science', 'information technology', 'electronics', 'mechanical', 
    'electrical', 'civil', 'chemical', 'biotechnology', 'data science',
    'artificial intelligence', 'software engineering'
]


class ResumeParser:
    """Parse resume and extract relevant information."""
    
    def __init__(self):
        self.text = ""
        
    def extract_text_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF file."""
        if pdfplumber is None:
            raise ImportError("pdfplumber not installed. Run: pip install pdfplumber")
        
        text = ""
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        return text
    
    def extract_text_from_docx(self, file_path: str) -> str:
        """Extract text from DOCX file."""
        if Document is None:
            raise ImportError("python-docx not installed. Run: pip install python-docx")
        
        doc = Document(file_path)
        text = "\n".join([para.text for para in doc.paragraphs])
        return text
    
    def extract_text(self, file_path: str) -> str:
        """Extract text from resume file."""
        path = Path(file_path)
        ext = path.suffix.lower()
        
        if ext == '.pdf':
            return self.extract_text_from_pdf(file_path)
        elif ext in ['.docx', '.doc']:
            return self.extract_text_from_docx(file_path)
        else:
            raise ValueError(f"Unsupported file format: {ext}")
    
    def extract_skills(self, text: str) -> List[str]:
        """Extract technical skills from resume text."""
        text_lower = text.lower()
        found_skills = []
        
        for category, skills in TECHNICAL_SKILLS.items():
            for skill in skills:
                if skill.lower() in text_lower:
                    found_skills.append(skill.title())
        
        return list(set(found_skills))
    
    def extract_soft_skills(self, text: str) -> List[str]:
        """Extract soft skills from resume text."""
        text_lower = text.lower()
        return [skill.title() for skill in SOFT_SKILLS if skill in text_lower]
    
    def extract_cgpa(self, text: str) -> Optional[float]:
        """Extract CGPA from resume text."""
        # Look for CGPA patterns
        patterns = [
            r'cgpa[:\s]*(\d+\.?\d*)',
            r'gpa[:\s]*(\d+\.?\d*)',
            r'(\d+\.?\d*)[/\s]*10[.\s]*scale',
            r'(\d+\.?\d*)[/\s]*4\.0',
        ]
        
        for pattern in patterns:
            match = re.search(pattern, text.lower())
            if match:
                cgpa = float(match.group(1))
                # Convert if on 4.0 scale
                if cgpa <= 4.0:
                    cgpa = cgpa * 2.5
                if 4.0 <= cgpa <= 10.0:
                    return round(cgpa, 2)
        return None
    
    def extract_percentage(self, text: str, context: str) -> Optional[float]:
        """Extract percentage from text near a context word."""
        text_lower = text.lower()
        context_lower = context.lower()
        
        # Find context and look for percentage nearby
        idx = text_lower.find(context_lower)
        if idx != -1:
            # Look in 100 chars around context
            snippet = text_lower[max(0, idx-50):idx+100]
            match = re.search(r'(\d{2,3}(?:\.\d+)?)[%\s]*(?:percent|%)?', snippet)
            if match:
                pct = float(match.group(1))
                if 30 <= pct <= 100:
                    return round(pct, 1)
        return None
    
    def extract_education(self, text: str) -> Dict:
        """Extract education details."""
        text_lower = text.lower()
        
        degree = None
        branch = None
        
        # Find degree
        for deg_name, pattern in DEGREE_PATTERNS.items():
            if re.search(pattern, text_lower):
                degree = deg_name.upper()
                break
        
        # Find branch
        for br in BRANCH_PATTERNS:
            if br in text_lower:
                branch = br.title()
                break
        
        return {'degree': degree, 'branch': branch}
    
    def extract_experience(self, text: str) -> Dict:
        """Extract experience details."""
        text_lower = text.lower()
        
        # Count internships
        internship_count = len(re.findall(r'intern(?:ship)?', text_lower))
        
        # Count projects
        project_count = len(re.findall(r'project', text_lower))
        
        # Work experience in months
        work_exp = 0
        exp_match = re.search(r'(\d+)\s*(?:year|yr)', text_lower)
        if exp_match:
            work_exp = int(exp_match.group(1)) * 12
        
        exp_match = re.search(r'(\d+)\s*month', text_lower)
        if exp_match:
            work_exp += int(exp_match.group(1))
        
        # Certifications count
        cert_count = text_lower.count('certif')
        
        return {
            'internship_count': min(internship_count, 5),
            'live_projects': min(project_count, 8),
            'work_experience_months': min(work_exp, 60),
            'certifications': min(cert_count, 8)
        }
    
    def estimate_scores(self, skills: List[str], soft_skills: List[str]) -> Dict:
        """Estimate technical and soft skill scores based on extracted skills."""
        # Technical score based on skill count and variety
        tech_score = min(100, len(skills) * 8 + 30)
        
        # Soft skill score
        soft_score = min(100, len(soft_skills) * 12 + 40)
        
        # Aptitude/entrance score (default estimate)
        aptitude_score = 65
        
        return {
            'technical_skill_score': tech_score,
            'soft_skill_score': soft_score,
            'entrance_exam_score': aptitude_score
        }
    
    def parse_resume(self, file_path: str) -> Dict:
        """Parse resume and extract all relevant information."""
        text = self.extract_text(file_path)
        self.text = text
        
        skills = self.extract_skills(text)
        soft_skills = self.extract_soft_skills(text)
        education = self.extract_education(text)
        experience = self.extract_experience(text)
        scores = self.estimate_scores(skills, soft_skills)
        
        # Extract or estimate scores
        cgpa = self.extract_cgpa(text) or 7.0
        ssc = self.extract_percentage(text, '10th') or self.extract_percentage(text, 'ssc') or 70
        hsc = self.extract_percentage(text, '12th') or self.extract_percentage(text, 'hsc') or 70
        degree_pct = self.extract_percentage(text, 'degree') or self.extract_percentage(text, 'aggregate') or 70
        
        return {
            'cgpa': cgpa,
            'ssc_percentage': ssc,
            'hsc_percentage': hsc,
            'degree_percentage': degree_pct,
            'entrance_exam_score': scores['entrance_exam_score'],
            'technical_skill_score': scores['technical_skill_score'],
            'soft_skill_score': scores['soft_skill_score'],
            'internship_count': experience['internship_count'],
            'live_projects': experience['live_projects'],
            'work_experience_months': experience['work_experience_months'],
            'certifications': experience['certifications'],
            'attendance_percentage': 85,  # Default
            'backlogs': 0,  # Default
            'extracurricular_activities': 'leadership' in text.lower() or 'volunteer' in text.lower(),
            'current_skills': skills,
            'extracted_info': {
                'degree': education.get('degree'),
                'branch': education.get('branch'),
                'skills_found': skills,
                'soft_skills_found': soft_skills
            }
        }


# Global instance
resume_parser = ResumeParser()
