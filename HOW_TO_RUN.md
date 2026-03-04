# 🚀 How to Run SkillVerse

This guide will help you set up and run the **SkillVerse** placement prediction platform locally.

## Prerequisites

*   **Node.js** (v18 or higher)
*   **Python** (v3.9 or higher)
*   **Git**

---

## 1. Backend Setup (FastAPI)

The backend powers the AI logic, database, and authentication.

1.  **Navigate to the backend folder:**
    ```bash
    cd backend
    ```

2.  **Create a Virtual Environment (Optional but Recommended):**
    ```bash
    python -m venv .venv
    # Windows
    .\.venv\Scripts\activate
    # Mac/Linux
    source .venv/bin/activate
    ```

3.  **Install Dependencies:**
    ```bash
    pip install -r requirements.txt
    ```
    *Note: This will install `duckduckgo-search` and `beautifulsoup4` required for the new Live Interview feature.*

4.  **Run the Server:**
    ```bash
    python -m uvicorn main:app --reload --port 8000
    ```
    *   The API will start at `http://localhost:8000`
    *   Swagger Docs available at `http://localhost:8000/docs`

---

## 2. Frontend Setup (React + Vite)

The frontend is the user interface.

1.  **Open a new terminal and navigate to the frontend folder:**
    ```bash
    cd frontend
    ```

2.  **Install Dependencies:**
    ```bash
    npm install
    ```

3.  **Start the Development Server:**
    ```bash
    npm run dev
    ```
    *   The app will typically open at `http://localhost:5173`

---

## 3. Generating Research Graphs 📊

If you are using this project for a research paper, you can generate visualization plots (Feature Importance, ROC Curve, Confusion Matrix) using the included script.

1.  **Ensure Backend Dependencies are installed.**
2.  **Run the visualization script from the root directory:**
    ```bash
    # Make sure you are in the root 'backend' folder (parent of backend/ and frontend/)
    python research_viz.py
    ```
3.  **Check the Output:**
    *   Graphs will be saved in the `research_plots/` directory.

---

## Troubleshooting

*   **Database Errors:** If you see database columns missing errors, delete `backend/skillverse.db` and restart the backend server. It will recreate the database with the latest schema.
*   **Live Search Fails:** If the Mock Interviewer says "I couldn't connect to the live search", check your internet connection. The backend uses DuckDuckGo to fetch real-time questions.
