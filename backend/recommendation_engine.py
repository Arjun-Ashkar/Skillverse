"""
Recommendation engine for skill gaps, job guidance, roadmaps, and courses.
"""
from typing import List, Dict, Any
from ml_model import placement_model


class RecommendationEngine:
    """Engine for generating personalized recommendations."""
    
    # Job role mappings based on skill profiles
    JOB_ROLES = {
        'high_tech': [
            'Software Developer', 'Full Stack Developer', 'Backend Developer',
            'Data Engineer', 'DevOps Engineer', 'Cloud Engineer'
        ],
        'medium_tech': [
            'Associate Software Engineer', 'Junior Developer', 
            'QA Engineer', 'Technical Support Engineer', 'IT Analyst'
        ],
        'entry_level': [
            'Graduate Trainee', 'Technical Trainee', 'Support Engineer',
            'System Administrator', 'Network Administrator'
        ]
    }
    
    # Company type mappings
    COMPANY_TYPES = {
        'product': ['Product-based companies (Google, Microsoft, Amazon, etc.)'],
        'service_tier1': ['Tier-1 Service Companies (TCS Digital, Infosys PP, Wipro Turbo)'],
        'service_tier2': ['Service-based Companies (TCS, Infosys, Wipro, Cognizant, HCL)'],
        'startup': ['Startups and Mid-sized Companies'],
        'mass_hiring': ['Mass Hiring Companies', 'BPO/KPO Companies']
    }
    
    # Course recommendations database with real links
    COURSES = {
        'technical_low': [
            {
                'course_name': 'Data Structures & Algorithms - Complete Guide',
                'skills_covered': ['Arrays', 'LinkedList', 'Trees', 'Graphs', 'Dynamic Programming'],
                'difficulty': 'Beginner to Intermediate',
                'placement_relevance': 'Essential for clearing technical interviews at all companies',
                'url': 'https://www.udemy.com/course/master-the-coding-interview-data-structures-algorithms/',
                'platform': 'Udemy'
            },
            {
                'course_name': 'Python for Data Science and Machine Learning',
                'skills_covered': ['Python', 'NumPy', 'Pandas', 'Scikit-learn'],
                'difficulty': 'Beginner',
                'placement_relevance': 'High demand skill for Data Science and Backend roles',
                'url': 'https://www.coursera.org/specializations/python-data-science',
                'platform': 'Coursera'
            }
        ],
        'technical_medium': [
            {
                'course_name': 'System Design Fundamentals',
                'skills_covered': ['Scalability', 'Database Design', 'API Design', 'Caching'],
                'difficulty': 'Intermediate',
                'placement_relevance': 'Required for product-based company interviews',
                'url': 'https://www.educative.io/courses/grokking-the-system-design-interview',
                'platform': 'Educative'
            },
            {
                'course_name': 'Full Stack Web Development',
                'skills_covered': ['React', 'Node.js', 'MongoDB', 'REST APIs'],
                'difficulty': 'Intermediate',
                'placement_relevance': 'Most in-demand skill combination for web development roles',
                'url': 'https://www.udemy.com/course/the-complete-web-development-bootcamp/',
                'platform': 'Udemy'
            }
        ],
        'communication': [
            {
                'course_name': 'Business Communication Skills',
                'skills_covered': ['Presentation', 'Email Writing', 'Meeting Skills'],
                'difficulty': 'Beginner',
                'placement_relevance': 'Critical for HR rounds and group discussions',
                'url': 'https://www.coursera.org/learn/wharton-communication-skills',
                'platform': 'Coursera'
            },
            {
                'course_name': 'Technical Interview Preparation',
                'skills_covered': ['Problem Explanation', 'Code Walkthrough', 'Behavioral Questions'],
                'difficulty': 'Intermediate',
                'placement_relevance': 'Directly impacts interview performance across all rounds',
                'url': 'https://www.pramp.com/',
                'platform': 'Pramp (Free)'
            }
        ],
        'aptitude': [
            {
                'course_name': 'Quantitative Aptitude for Placements',
                'skills_covered': ['Number Systems', 'Probability', 'Time & Work', 'Percentages'],
                'difficulty': 'Beginner to Intermediate',
                'placement_relevance': 'First elimination round in most campus placements',
                'url': 'https://www.indiabix.com/',
                'platform': 'IndiaBix (Free)'
            }
        ],
        'projects': [
            {
                'course_name': 'Build Real-World Projects Portfolio',
                'skills_covered': ['Project Planning', 'Git', 'Deployment', 'Documentation'],
                'difficulty': 'Intermediate',
                'placement_relevance': 'Demonstrates practical skills to recruiters',
                'url': 'https://www.freecodecamp.org/',
                'platform': 'freeCodeCamp (Free)'
            }
        ],
        'certifications': [
            {
                'course_name': 'AWS Cloud Practitioner Certification',
                'skills_covered': ['Cloud Fundamentals', 'AWS Services', 'Cloud Architecture'],
                'difficulty': 'Beginner',
                'placement_relevance': 'Highly valued certification for cloud roles'
            },
            {
                'course_name': 'Google Data Analytics Professional Certificate',
                'skills_covered': ['SQL', 'Data Visualization', 'Analytics'],
                'difficulty': 'Beginner',
                'placement_relevance': 'Industry-recognized credential for data roles'
            }
        ]
    }
    
    def __init__(self):
        self.model = placement_model
    
    def generate_skill_recommendations(
        self, 
        student_data: Dict, 
        shap_contributions: List[Dict]
    ) -> List[Dict]:
        """Generate skill improvement recommendations based on gaps."""
        recommendations = []
        benchmarks = self.model.get_benchmarks()
        
        # Identify weak areas (negative contributions)
        weak_areas = [c for c in shap_contributions if c['impact'] == 'negative']
        
        for area in weak_areas[:5]:  # Top 5 weak areas
            feature = area['feature_name']
            current_val = area['value']
            benchmark = benchmarks.get(feature, {}).get('median', 0)
            
            rec = self._get_skill_recommendation(feature, current_val, benchmark)
            if rec:
                recommendations.append(rec)
        
        # If no weak areas, suggest enhancement areas
        if not recommendations:
            neutral_areas = [c for c in shap_contributions if c['impact'] == 'neutral']
            for area in neutral_areas[:3]:
                feature = area['feature_name']
                current_val = area['value']
                benchmark = benchmarks.get(feature, {}).get('p75', 0)
                
                rec = self._get_skill_recommendation(feature, current_val, benchmark, enhance=True)
                if rec:
                    recommendations.append(rec)
        
        return recommendations
    
    def _get_skill_recommendation(
        self, 
        feature: str, 
        current: float, 
        benchmark: float,
        enhance: bool = False
    ) -> Dict:
        """Get specific recommendation for a feature."""
        prefix = "Enhance" if enhance else "Improve"
        
        recommendations_map = {
            'technical_skill_score': {
                'skill': 'Technical Skills',
                'current_status': f'Score: {current}/100 (Benchmark: {benchmark:.1f}/100)',
                'recommended_action': 'Practice DSA daily on LeetCode/HackerRank. Complete at least 100 medium-level problems.',
                'expected_benefit': 'Increases chances of clearing technical rounds by 40-50%'
            },
            'soft_skill_score': {
                'skill': 'Communication Skills',
                'current_status': f'Score: {current}/100 (Benchmark: {benchmark:.1f}/100)',
                'recommended_action': 'Join a public speaking club, practice mock interviews, and work on articulating technical concepts.',
                'expected_benefit': 'Essential for HR rounds and team collaboration assessments'
            },
            'cgpa': {
                'skill': 'Academic Performance (CGPA)',
                'current_status': f'Current: {current} (Benchmark: {benchmark:.2f})',
                'recommended_action': 'Focus on upcoming semesters to improve overall CGPA. Target 8.0+ for better opportunities.',
                'expected_benefit': 'Many companies have CGPA cutoffs at 7.0 or 7.5'
            },
            'internship_count': {
                'skill': 'Internship Experience',
                'current_status': f'{int(current)} internship(s) (Benchmark: {benchmark:.1f})',
                'recommended_action': 'Apply for virtual internships on Internshala, LinkedIn. Target 2-3 internships before final year.',
                'expected_benefit': 'Direct work experience is highly valued by recruiters'
            },
            'live_projects': {
                'skill': 'Project Portfolio',
                'current_status': f'{int(current)} project(s) (Benchmark: {benchmark:.1f})',
                'recommended_action': 'Build 2-3 end-to-end projects. Deploy on GitHub with proper documentation.',
                'expected_benefit': 'Demonstrates practical skills and passion for technology'
            },
            'backlogs': {
                'skill': 'Academic Backlogs',
                'current_status': f'{int(current)} backlog(s) (Should be: 0)',
                'recommended_action': 'Clear all backlogs immediately. This is a hard filter for most companies.',
                'expected_benefit': 'Removes a major rejection reason from your profile'
            },
            'certifications': {
                'skill': 'Certifications',
                'current_status': f'{int(current)} certification(s) (Benchmark: {benchmark:.1f})',
                'recommended_action': 'Get certified in cloud (AWS/Azure) or data analytics. Focus on industry-recognized credentials.',
                'expected_benefit': 'Adds credibility and shows initiative for continuous learning'
            },
            'entrance_exam_score': {
                'skill': 'Aptitude Skills',
                'current_status': f'Score: {current}/100 (Benchmark: {benchmark:.1f}/100)',
                'recommended_action': 'Practice aptitude daily. Use platforms like IndiaBix, PrepInsta.',
                'expected_benefit': 'First cutoff in most placement drives. Critical to clear.'
            }
        }
        
        return recommendations_map.get(feature)
    
    def generate_job_guidance(
        self, 
        probability: float, 
        risk_level: str,
        student_data: Dict
    ) -> Dict:
        """Generate job role and company guidance."""
        tech_score = student_data.get('technical_skill_score', 50)
        cgpa = student_data.get('cgpa', 6.0)
        
        if probability >= 0.75 and tech_score >= 80:
            roles = self.JOB_ROLES['high_tech']
            companies = self.COMPANY_TYPES['product'] + self.COMPANY_TYPES['service_tier1']
            advice = "Your profile is strong. Aim for product-based companies and prepare for system design interviews."
        elif probability >= 0.55:
            roles = self.JOB_ROLES['medium_tech']
            companies = self.COMPANY_TYPES['service_tier1'] + self.COMPANY_TYPES['service_tier2']
            advice = "Focus on DSA and projects. Service-based Tier 1 companies are achievable with more preparation."
        elif probability >= 0.35:
            roles = self.JOB_ROLES['entry_level'] + self.JOB_ROLES['medium_tech'][:2]
            companies = self.COMPANY_TYPES['service_tier2'] + self.COMPANY_TYPES['startup']
            advice = "Build a stronger project portfolio and improve technical skills. Target mass hiring drives initially."
        else:
            roles = self.JOB_ROLES['entry_level']
            companies = self.COMPANY_TYPES['mass_hiring'] + self.COMPANY_TYPES['service_tier2']
            advice = "Focus on fundamentals. Clear any backlogs first. Target trainee positions and upskill on the job."
        
        return {
            'suitable_roles': roles[:5],
            'suitable_company_types': companies,
            'application_advice': advice
        }
    
    def generate_roadmap(
        self, 
        risk_level: str, 
        weak_areas: List[Dict],
        student_data: Dict
    ) -> Dict:
        """Generate adaptive improvement roadmap."""
        if risk_level == "High":
            return self._foundation_roadmap(weak_areas)
        elif risk_level == "Medium":
            return self._strengthening_roadmap(weak_areas)
        else:
            return self._interview_ready_roadmap(weak_areas)
    
    def _foundation_roadmap(self, weak_areas: List[Dict]) -> Dict:
        """Roadmap for high-risk students - focus on fundamentals."""
        return {
            'duration': '8 weeks',
            'weekly_plan': {
                'week_1': {
                    'focus': 'Programming Fundamentals',
                    'tasks': [
                        'Complete any pending backlogs',
                        'Learn/revise one programming language thoroughly',
                        'Solve 20 easy problems on HackerRank'
                    ],
                    'resources': ['HackerRank 30 Days of Code', 'FreeCodeCamp']
                },
                'week_2': {
                    'focus': 'Data Structures Basics',
                    'tasks': [
                        'Learn Arrays, Strings, LinkedList',
                        'Solve 25 problems on these topics',
                        'Watch DSA tutorials daily (1 hour)'
                    ],
                    'resources': ['LeetCode Easy', 'Abdul Bari YouTube']
                },
                'week_3': {
                    'focus': 'Communication & Aptitude',
                    'tasks': [
                        'Practice aptitude (2 hours daily)',
                        'Give 2 mock interviews',
                        'Work on email writing and professional communication'
                    ],
                    'resources': ['PrepInsta', 'Pramp for mock interviews']
                },
                'week_4': {
                    'focus': 'Project Development',
                    'tasks': [
                        'Start one end-to-end project',
                        'Use Git for version control',
                        'Document project on GitHub'
                    ],
                    'resources': ['GitHub Student Pack', 'Vercel for deployment']
                },
                'week_5': {
                    'focus': 'Advanced DSA',
                    'tasks': [
                        'Learn Trees and Graphs',
                        'Solve 30 medium problems',
                        'Understand time complexity'
                    ],
                    'resources': ['LeetCode Medium', 'NeetCode roadmap']
                },
                'week_6': {
                    'focus': 'Technical Interview Prep',
                    'tasks': [
                        'Practice explaining code solutions',
                        'Review common interview patterns',
                        'Give 3 technical mock interviews'
                    ],
                    'resources': ['InterviewBit', 'Pramp']
                },
                'week_7': {
                    'focus': 'Resume & Profile Building',
                    'tasks': [
                        'Create ATS-friendly resume',
                        'Complete LinkedIn profile',
                        'Apply for virtual internships'
                    ],
                    'resources': ['Resume Worded', 'LinkedIn Learning']
                },
                'week_8': {
                    'focus': 'Interview Readiness',
                    'tasks': [
                        'Complete one certification',
                        'Give full mock interview rounds',
                        'Apply to 20+ companies'
                    ],
                    'resources': ['Company career pages', 'AngelList']
                }
            }
        }
    
    def _strengthening_roadmap(self, weak_areas: List[Dict]) -> Dict:
        """Roadmap for medium-risk students - strengthen gaps."""
        return {
            'duration': '6 weeks',
            'weekly_plan': {
                'week_1': {
                    'focus': 'Identify & Target Weak Areas',
                    'tasks': [
                        'Assess current skill levels honestly',
                        'Create focused study plan for gaps',
                        'Solve 30 medium DSA problems'
                    ],
                    'resources': ['LeetCode', 'Self-assessment tests']
                },
                'week_2': {
                    'focus': 'Technical Deep Dive',
                    'tasks': [
                        'Master one technology stack completely',
                        'Build one full-stack project',
                        'Learn system design basics'
                    ],
                    'resources': ['System Design Primer', 'Full Stack Open']
                },
                'week_3': {
                    'focus': 'Communication Excellence',
                    'tasks': [
                        'Practice group discussions',
                        'Give 4 mock HR interviews',
                        'Work on body language and confidence'
                    ],
                    'resources': ['Toastmasters', 'YouTube HR interview tips']
                },
                'week_4': {
                    'focus': 'Competitive Preparation',
                    'tasks': [
                        'Participate in 2 coding contests',
                        'Solve 40 medium-hard problems',
                        'Time yourself while solving'
                    ],
                    'resources': ['Codeforces', 'LeetCode Weekly Contest']
                },
                'week_5': {
                    'focus': 'Interview Simulation',
                    'tasks': [
                        'Complete full interview rounds (Tech + HR)',
                        'Get feedback and iterate',
                        'Practice behavioral questions (STAR method)'
                    ],
                    'resources': ['Pramp', 'Interviewing.io']
                },
                'week_6': {
                    'focus': 'Application Sprint',
                    'tasks': [
                        'Apply to 30+ relevant companies',
                        'Customize resume for each role',
                        'Follow up on applications'
                    ],
                    'resources': ['LinkedIn Jobs', 'Company career pages']
                }
            }
        }
    
    def _interview_ready_roadmap(self, weak_areas: List[Dict]) -> Dict:
        """Roadmap for low-risk students - polish for interviews."""
        return {
            'duration': '4 weeks',
            'weekly_plan': {
                'week_1': {
                    'focus': 'Advanced Problem Solving',
                    'tasks': [
                        'Solve 20 hard DSA problems',
                        'Practice system design questions',
                        'Review all past projects for discussion'
                    ],
                    'resources': ['LeetCode Hard', 'System Design Interview book']
                },
                'week_2': {
                    'focus': 'Company-Specific Preparation',
                    'tasks': [
                        'Research target companies thoroughly',
                        'Practice company-specific questions',
                        'Prepare thoughtful questions to ask'
                    ],
                    'resources': ['Glassdoor', 'LeetCode company tags']
                },
                'week_3': {
                    'focus': 'Mock Interview Circuit',
                    'tasks': [
                        'Give 5+ full mock interviews',
                        'Practice under time pressure',
                        'Record and review your performance'
                    ],
                    'resources': ['Pramp', 'Peer mock sessions']
                },
                'week_4': {
                    'focus': 'Final Polish',
                    'tasks': [
                        'Refine pitch and story',
                        'Prepare for salary negotiation',
                        'Stay calm and confident for actual interviews'
                    ],
                    'resources': ['Negotiation guides', 'Mindfulness apps']
                }
            }
        }
    
    def generate_course_recommendations(
        self, 
        shap_contributions: List[Dict],
        student_data: Dict
    ) -> List[Dict]:
        """Generate relevant course recommendations."""
        courses = []
        tech_score = student_data.get('technical_skill_score', 50)
        soft_score = student_data.get('soft_skill_score', 50)
        projects = student_data.get('live_projects', 0)
        certs = student_data.get('certifications', 0)
        
        # Technical courses based on skill level
        if tech_score < 60:
            courses.extend(self.COURSES['technical_low'])
        elif tech_score < 80:
            courses.extend(self.COURSES['technical_medium'])
        else:
            courses.extend(self.COURSES['technical_medium'][1:])  # Advanced only
        
        # Communication courses if needed
        if soft_score < 70:
            courses.extend(self.COURSES['communication'])
        
        # Project courses if needed
        if projects < 2:
            courses.extend(self.COURSES['projects'])
        
        # Certification courses if few certifications
        if certs < 2:
            courses.extend(self.COURSES['certifications'])
        
        # Limit to top 5 most relevant
        return courses[:5]


# Global engine instance
recommendation_engine = RecommendationEngine()
