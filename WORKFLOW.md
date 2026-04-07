# Workflow & Technology Stack

This document provides a simple overview of how the **AI Professor Agent** works and the technologies it uses.

## 🚀 Technology Stack

### Frontend (User Interface)
- **React (Vite)**: Modern, fast framework for the web dashboard.
- **Tailwind CSS**: Used for the "Glassmorphism" and premium dark-mode design.
- **Lucide React**: Clean, modern icons for navigation and features.
- **Axios**: Handles communication between the frontend and the backend API.

### Backend (The Brain)
- **FastAPI (Python)**: High-performance API framework that handles all logic.
- **Uvicorn**: The lightning-fast server that runs the Python API.
- **SQLite (SQLAlchemy)**: A lightweight database that stores user accounts, course names, and grades.

### Artificial Intelligence (AI)
- **Ollama**: Runs the LLM (Large Language Model) locally on your machine (Default: `phi3`).
- **ChromaDB**: A "Vector Database" that stores processed course materials for instant searching.
- **Sentence-Transformers**: Converts text into mathematical "embeddings" so the AI can "understand" and find relevant info.
- **PyPDF**: Extracts text from uploaded PDF documents.

---

## 🛠️ How it Works (The Workflow)

### 1. Authentication & Profiling
When you **Sign Up**, your password is securely hashed and stored in the SQLite database. Once logged in, the system tracks your activity to build a **Student Profile**, identifying which topics you are strong in and which ones need more work.

### 2. Knowledge Ingestion (Uploading Materials)
When a Professor uploads a document (like a PDF):
1. **Text Extraction**: The system reads the PDF content.
2. **Chunking**: The long text is broken into small, manageable pieces (chunks).
3. **Embedding**: Each piece is converted into a vector (a list of numbers representing meaning).
4. **Vector Storage**: These vectors are saved in **ChromaDB** for future search.

### 3. AI Tutoring (RAG - Retrieval Augmented Generation)
When a Student asks a question:
1. **Search**: The system searches **ChromaDB** to find the most relevant chunks from the course materials.
2. **Context Building**: It combines the question, the matching material chunks, and the student's performance profile.
3. **Professor Response**: It sends all this to **Ollama**, which acts as a "Professor" to provide a personalized answer with citations (e.g., "[Source 1]").

### 4. Progress & Grading
- **Automatic Analysis**: The system analyzes the questions you ask to automatically detect your "Weak Topics."
- **Grading**: When you submit work, the AI evaluates it against the course material to give you a score and feedback.
- **Recommendations**: Based on your score and weak areas, the system suggests specific materials to review.

---

## 🖥️ Running the Project
- **Frontend**: `cd frontend-react && npm run dev` (Runs on port 3000)
- **Backend**: `python3 -m uvicorn backend.main:app --reload` (Runs on port 8000)
- **AI**: Ensure **Ollama** is running on your computer.
