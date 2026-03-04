"""
Web Search Service for generating interview questions.
Uses DuckDuckGo to find real-time interview questions for specific roles.
"""
from duckduckgo_search import DDGS
from typing import List, Dict
import re
import random

def generate_interview_questions(role: str, count: int = 3) -> List[Dict]:
    """
    Generate interview questions for a given role using web search.
    """
    try:
        # Search query
        query = f"{role} technical interview questions and answers site:geeksforgeeks.org OR site:interviewbit.com OR site:javatpoint.com"
        
        results = []
        with DDGS() as ddgs:
            # Get search results
            search_results = list(ddgs.text(query, max_results=5))
            
            for res in search_results:
                title = res.get('title', '')
                body = res.get('body', '')
                
                # Extract potential questions from snippets
                # This is a heuristic approach - looking for question marks and technical terms
                sentences = re.split(r'[.!?]+', body)
                for sentence in sentences:
                    sentence = sentence.strip()
                    if len(sentence) > 20 and (
                        "what is" in sentence.lower() or 
                        "explain" in sentence.lower() or 
                        "difference" in sentence.lower() or
                        "how to" in sentence.lower()
                    ):
                        # Clean up
                        question = sentence.strip()
                        if not question.endswith('?'):
                            question += '?'
                            
                        # Extract keywords (simple heuristic)
                        words = [w for w in question.split() if len(w) > 4]
                        keywords = words[:5]
                        
                        results.append({
                            "text": question,
                            "keywords": keywords,
                            "minWordCount": 20,
                            "concept": "Technical Concept",
                            "source": title
                        })

        # Fallback if no questions found (or network error)
        if not results:
            return get_fallback_questions(role)
            
        # Select random questions
        if len(results) >= count:
            return random.sample(results, count)
        else:
            # Pad with fallbacks
            results.extend(get_fallback_questions(role))
            return results[:count]
            
    except Exception as e:
        print(f"Search failed: {e}")
        return get_fallback_questions(role)

def get_fallback_questions(role: str) -> List[Dict]:
    """Static fallback questions if search fails."""
    common_questions = [
        {
            "text": f"What are the core skills required for a {role}?",
            "keywords": ["skills", "technical", "experience"],
            "minWordCount": 20,
            "concept": "General Competency",
            "source": "Offline Fallback"
        },
        {
            "text": "Describe a challenging project you worked on.",
            "keywords": ["project", "challenge", "solution", "team"],
            "minWordCount": 30,
            "concept": "Behavioral",
            "source": "Offline Fallback"
        },
        {
            "text": "How do you keep yourself updated with latest technologies?",
            "keywords": ["blogs", "news", "learning", "courses"],
            "minWordCount": 15,
            "concept": "Continuous Learning",
            "source": "Offline Fallback"
        }
    ]
    return common_questions

def search_courses(topic: str, count: int = 5) -> List[Dict]:
    """
    Search for free courses and tutorials for a given topic.
    """
    try:
        # Search query for free courses
        query = f"best free course tutorial for {topic} site:coursera.org OR site:udemy.com OR site:youtube.com OR site:freecodecamp.org OR site:geeksforgeeks.org"
        
        results = []
        with DDGS() as ddgs:
            # Get search results
            search_results = list(ddgs.text(query, max_results=8))
            
            for res in search_results:
                title = res.get('title', '')
                href = res.get('href', '')
                body = res.get('body', '')
                
                # Basic filtering
                if not href or "login" in href.lower() or "signup" in href.lower():
                    continue
                    
                # Determine platform
                platform = "Web"
                if "coursera" in href: platform = "Coursera"
                elif "udemy" in href: platform = "Udemy"
                elif "youtube" in href: platform = "YouTube"
                elif "freecodecamp" in href: platform = "freeCodeCamp"
                elif "geeksforgeeks" in href: platform = "GeeksforGeeks"
                
                results.append({
                    "course_name": title,
                    "url": href,
                    "platform": platform,
                    "difficulty": "All Levels",
                    "skills_covered": [topic, "Practical Learning"],
                    "placement_relevance": "High (Live Search)"
                })
                
                if len(results) >= count:
                    break
        
        return results
    except Exception as e:
        print(f"Course search failed: {e}")
        return []
