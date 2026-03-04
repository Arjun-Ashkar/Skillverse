# 🚀 SkillVerse AI

> **AI-Powered Career Intelligence System for Student Placement Readiness Assessment**

[![Python](https://img.shields.io/badge/Python-3.9+-blue.svg)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green.svg)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19-61DAFB.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🎯 **Placement Probability** | ML-powered prediction with confidence intervals |
| 🧠 **Explainable AI** | SHAP-style insights explaining key factors |
| 📈 **Skill Recommendations** | Personalized improvement suggestions |
| 💼 **Job Guidance** | Suitable roles & company types based on profile |
| 🗺️ **Adaptive Roadmap** | Custom 4-8 week improvement plan |
| 📚 **Course Recommendations** | Curated courses for skill gaps |
| 📄 **PDF Export** | Download career readiness report |
| 🤖 **AI Mock Interviewer** | Simulated technical interview with scoring |
| 📤 **Real Resume Parser** | Auto-extract skills/degree from PDF/DOCX |

---

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **scikit-learn** - Machine learning (Random Forest with probability calibration)
- **Pandas/NumPy** - Data processing
- **Pydantic** - Data validation
- **pdfplumber/docx** - Resume parsing

### Frontend
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **CSS3** - Glassmorphism design with animations

---

## 📦 Installation

### Prerequisites
- Python 3.9+
- Node.js 18+
- npm or yarn

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate  # Linux/Mac
# OR
.\venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`

### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

---

## 🚀 Quick Start

1. **Start backend** (Terminal 1):
   ```bash
   cd backend && uvicorn main:app --reload
   ```

2. **Start frontend** (Terminal 2):
   ```bash
   cd frontend && npm run dev
   ```

3. **Open browser**: Navigate to `http://localhost:5173`

4. **Enter your profile**: Fill in academic and skill details

5. **Get predictions**: Click "Analyze Placement Readiness"

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Health check |
| `GET` | `/health` | Detailed health status |
| `POST` | `/predict` | Get placement prediction |
| `GET` | `/benchmarks` | Get placement benchmarks |

### Sample Request

```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "cgpa": 8.5,
    "ssc_percentage": 85,
    "hsc_percentage": 82,
    "degree_percentage": 78,
    "entrance_exam_score": 75,
    "technical_skill_score": 80,
    "soft_skill_score": 75,
    "internship_count": 2,
    "live_projects": 3,
    "work_experience_months": 6,
    "certifications": 2,
    "attendance_percentage": 90,
    "backlogs": 0,
    "extracurricular_activities": true,
    "current_skills": ["Python", "React", "SQL"]
  }'
```

---

## 🤖 ML Model Details

The placement prediction model uses:

- **Algorithm**: Random Forest Classifier with 200 estimators
- **Calibration**: Isotonic regression for accurate probability estimates
- **Class Balancing**: Handles imbalanced dataset (17% placed)
- **Features**: 14 academic and experience factors
- **Probability Boosting**: Smart adjustments based on key indicators

### Key Prediction Factors

1. **CGPA** - Academic performance (highest weight)
2. **Technical Skills** - Programming & problem-solving
3. **Backlogs** - Negative impact if present
4. **Internships** - Real-world experience
5. **Live Projects** - Practical skills demonstration
6. **Soft Skills** - Communication abilities

---

## 📊 Dataset

The model is trained on a dataset of **5,000 students** with:
- Academic scores (10th, 12th, Degree, CGPA)
- Skill assessments (Technical, Soft skills)
- Experience metrics (Internships, Projects, Work experience)
- Certifications and extracurricular activities
- Placement outcomes with salary data

---

## 📁 Project Structure

```
SkillVerse-AI/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── ml_model.py          # ML model (training & prediction)
│   ├── recommendation_engine.py  # Skill & career recommendations
│   ├── schemas.py           # Pydantic models
│   ├── requirements.txt     # Python dependencies
│   └── models/              # Trained model storage
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx          # Main React component
│   │   ├── api.ts           # API client & types
│   │   ├── index.css        # Glassmorphism styles
│   │   └── components/      # Reusable UI components
│   ├── package.json         # Node dependencies
│   └── vite.config.ts       # Vite configuration
│
└── student_academic_placement_performance_dataset.csv  # Training data
```

---

## 🎨 UI Features

- **Glassmorphism Design** - Modern frosted glass aesthetic
- **Dark Theme** - Premium dark mode with purple accents
- **Animated Progress Ring** - Visual placement score display
- **Responsive Layout** - Works on all screen sizes
- **Smooth Animations** - Fade-in effects and transitions
- **Print-ready PDF** - Export your full report

---

## 🔧 Configuration

### Backend Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8000` | Server port |
| `HOST` | `0.0.0.0` | Server host |
| `CORS_ORIGINS` | `*` | Allowed origins |

### Frontend Configuration

Edit `src/api.ts` to change the API base URL:
```typescript
const API_BASE = 'http://localhost:8000';
```

---

## 📝 Development

### Running Tests

```bash
# Backend
cd backend
python -m pytest tests/

# Frontend
cd frontend
npm run lint
```

### Building for Production

```bash
# Frontend production build
cd frontend
npm run build

# The built files will be in frontend/dist/
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Authors

**SkillVerse AI Team**

---

<p align="center">
  Made with ❤️ for Indian Campus Placements
</p>
