// API types matching backend schemas

export interface StudentProfile {
  degree?: string;
  branch?: string;
  year?: number;
  cgpa: number;
  ssc_percentage: number;
  hsc_percentage: number;
  degree_percentage: number;
  entrance_exam_score: number;
  technical_skill_score: number;
  soft_skill_score: number;
  internship_count: number;
  live_projects: number;
  work_experience_months: number;
  certifications: number;
  attendance_percentage: number;
  backlogs: number;
  extracurricular_activities: boolean;
  current_skills: string[];
  target_role?: string;
}

export interface ExplainableInsight {
  factor: string;
  impact: 'positive' | 'negative' | 'neutral';
  explanation: string;
  contribution: number;
}

export interface SkillRecommendation {
  skill: string;
  current_status: string;
  recommended_action: string;
  expected_benefit: string;
}

export interface JobGuidance {
  suitable_roles: string[];
  suitable_company_types: string[];
  application_advice: string;
}

export interface WeeklyPlan {
  focus: string;
  tasks: string[];
  resources: string[];
}

export interface AdaptiveRoadmap {
  duration: string;
  weekly_plan: Record<string, WeeklyPlan>;
}

export interface CourseRecommendation {
  course_name: string;
  skills_covered: string[];
  difficulty: string;
  placement_relevance: string;
  url?: string;
  platform?: string;
}

export interface PlacementSummary {
  placement_probability: string; // Backend returns "85.5%"
  placement_probability_raw: number; // Backend returns 85.5
  confidence_interval: string;   // Backend returns "±5.2%"
  risk_level: 'Low' | 'Medium' | 'High';
}

export interface PredictionResponse {
  placement_summary: PlacementSummary;
  explainable_insights: ExplainableInsight[];
  skill_improvement_recommendations: SkillRecommendation[];
  job_and_company_guidance: JobGuidance;
  adaptive_roadmap: AdaptiveRoadmap;
  course_recommendations: CourseRecommendation[];
  final_guidance: string;
}

// API client
const API_BASE = 'http://127.0.0.1:8000';

export async function predictPlacement(profile: StudentProfile): Promise<PredictionResponse> {
  const response = await fetch(`${API_BASE}/predict`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(profile),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}

export interface ResumeUploadResponse {
  success: boolean;
  message: string;
  extracted_profile: StudentProfile & {
    extracted_info: {
      degree?: string;
      branch?: string;
      skills_found: string[];
      soft_skills_found: string[];
    };
  };
}

export async function uploadResume(file: File): Promise<ResumeUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE}/upload-resume`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || `Upload failed: ${response.status}`);
  }

  return response.json();
}

// ==================== Authentication ====================

export interface User {
  id: number;
  email: string;
  name: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface SavedProfile {
  id: number;
  name: string;
  cgpa: number;
  technical_skill_score?: number;
  created_at: string;
}

// Get auth token from localStorage
function getToken(): string | null {
  return localStorage.getItem('skillverse_token');
}

// Set auth token
export function setToken(token: string): void {
  localStorage.setItem('skillverse_token', token);
}

// Clear auth token
export function clearToken(): void {
  localStorage.removeItem('skillverse_token');
  localStorage.removeItem('skillverse_user');
}

// Register new user
export async function registerUser(email: string, name: string, password: string): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name, password }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Registration failed');
  }

  const data = await response.json();
  setToken(data.access_token);
  localStorage.setItem('skillverse_user', JSON.stringify(data.user));
  return data;
}

// Login user
export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Login failed');
  }

  const data = await response.json();
  setToken(data.access_token);
  localStorage.setItem('skillverse_user', JSON.stringify(data.user));
  return data;
}

// Get current user
export async function getMe(): Promise<User | null> {
  const token = getToken();
  if (!token) return null;

  try {
    const response = await fetch(`${API_BASE}/auth/me`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });

    if (!response.ok) {
      clearToken();
      return null;
    }

    return response.json();
  } catch {
    return null;
  }
}

// Get saved user from localStorage
export function getSavedUser(): User | null {
  const saved = localStorage.getItem('skillverse_user');
  return saved ? JSON.parse(saved) : null;
}

// Helper to handle API response errors
async function handleResponse(response: Response) {
  if (response.status === 401) {
    clearToken();
    window.location.href = '/login';
    throw new Error('Session expired. Please login again.');
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    let message = `API error: ${response.status}`;
    if (typeof error.detail === 'string') {
      message = error.detail;
    } else if (Array.isArray(error.detail) && error.detail.length > 0) {
      message = error.detail.map((e: any) => `${e.loc?.join('.')}: ${e.msg}`).join(', ');
    }
    throw new Error(message);
  }

  return response.json();
}

// Save a profile
export async function saveProfile(name: string, profile: StudentProfile): Promise<{ success: boolean; profile_id: number }> {
  const token = getToken();
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE}/profiles/save`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ name, profile }),
  });

  return handleResponse(response);
}

// Get user's saved profiles
export async function getProfiles(): Promise<{ profiles: SavedProfile[] }> {
  const token = getToken();
  if (!token) throw new Error('Not authenticated');

  console.log("Fetching profiles with token:", token);
  const response = await fetch(`${API_BASE}/profiles`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  console.log("Profiles response status:", response.status);

  return handleResponse(response);
}

// Load the latest profile in a single call
export async function loadLatestProfile(): Promise<StudentProfile | null> {
  const token = getToken();
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE}/profiles/latest`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });

  const data = await handleResponse(response);
  return data.profile || null;
}

// Load a specific profile
export async function loadProfile(profileId: number): Promise<StudentProfile> {
  const token = getToken();
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE}/profiles/${profileId}`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });

  return handleResponse(response);
}

// Generate interview questions
export interface InterviewConstraint {
  role: string;
  questions: {
    id: number;
    text: string;
    keywords: string[];
    minWordCount: number;
    concept: string;
    source?: string;
  }[];
}

export async function generateQuestions(role: string): Promise<InterviewConstraint> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}/interview/generate?role=${encodeURIComponent(role)}&count=3`, {
    headers
  });

  if (!response.ok) {
    throw new Error(`Failed to generate questions: ${response.status}`);
  }

  const data = await response.json();

  // Add IDs if missing
  if (data.questions) {
    data.questions = data.questions.map((q: any, i: number) => ({
      ...q,
      id: i + 1
    }));
  }

  return data;
}

export async function searchCourses(query: string): Promise<{ courses: CourseRecommendation[] }> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}/courses/search`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query })
  });

  if (!response.ok) {
    throw new Error(`Failed to search courses: ${response.status}`);
  }

  return response.json();
}


