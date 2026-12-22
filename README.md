# 🤖 AI Portfolio Chatbot

An AI-powered interactive portfolio chatbot that represents **Ravi Raj Kumar** and helps recruiters explore his education, technical skills, projects, internships, and achievements through natural language conversations.

Instead of browsing a traditional static resume, recruiters can directly interact with an AI assistant to learn about the candidate's technical background, project experience, and professional capabilities.

## 🌐 Live Demo

| Component | Link |
|---|---|
| **Frontend – Live Portfolio** | [Visit AI Portfolio Chatbot](https://ai-portfolio-chatbot-gamma.vercel.app) |
| **Backend – FastAPI** | [Visit Backend API](https://ai-portfolio-chatbot-7ei0.onrender.com) |
| **API Documentation** | [Explore API Docs](https://ai-portfolio-chatbot-7ei0.onrender.com/docs) |

## ✨ Features

- **AI-Powered Conversations:** Interact with an AI assistant using natural language.
- **Personalized Responses:** Answers questions based on the candidate's resume and professional information.
- **Project Exploration:** Learn about projects, technologies, implementation details, and challenges.
- **Recruiter-Friendly Interface:** Helps recruiters quickly understand the candidate's technical background.
- **Streaming Responses:** AI responses are displayed progressively instead of waiting for the complete response.
- **Conversation History:** Stores previous conversations using SQLite.
- **Clear Chat:** Allows users to clear their conversation history.
- **Job Description Context:** Supports providing a job description to help evaluate candidate-job fit.
- **Markdown Rendering:** Displays formatted responses, headings, lists, tables, and links.
- **Responsive UI:** Interactive React-based frontend.

## 🛠️ Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- React Markdown
- Remark GFM

### Backend
- Python
- FastAPI
- Uvicorn
- Pydantic
- SQLite
- Python Dotenv

### AI Integration
- Groq API
- LLM: `openai/gpt-oss-120b`
- Streaming Chat Completions

### Development & Deployment
- Git and GitHub
- Visual Studio Code
- Vercel – Frontend Hosting
- Render – Backend Hosting

## 🏗️ Project Architecture

```text
AI-Portfolio-Chatbot/
│
├── back/
│   ├── main.py
│   ├── models.py
│   ├── prompt.py
│   ├── database.py
│   ├── candidate.json
│   ├── requirements.txt
│   └── .env.example
│
├── my-chat/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── api.js
│   │   ├── icons.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## ⚙️ How It Works

1. A recruiter opens the portfolio website.
2. The recruiter enters a question in the chatbot.
3. The React frontend sends the question and session ID to the FastAPI backend.
4. The backend loads candidate information from `candidate.json`.
5. A personalized system prompt is generated using the candidate information and optional job description.
6. The backend sends the conversation to the Groq API.
7. The AI generates a response based on the available candidate information.
8. The response is streamed back to the frontend and displayed to the recruiter.
9. Conversation exchanges are stored in SQLite.

## 🚀 Run Locally

### Prerequisites

- Python 3.10+
- Node.js and npm
- Git
- Groq API Key

### 1. Clone the Repository

```bash
git clone https://github.com/raviraj1213/ai-portfolio-chatbot.git
cd ai-portfolio-chatbot
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd back
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate the environment on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the `back` folder:

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Backend runs at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd my-chat
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside `my-chat`:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend health check |
| POST | `/chat` | Send a message and receive a streamed AI response |
| GET | `/history/{session_id}` | Retrieve conversation history |
| DELETE | `/history/{session_id}` | Clear conversation history |

## 🔐 Environment Variables

| Variable | Description |
|---|---|
| `GROQ_API_KEY` | API key for Groq AI services |
| `GROQ_MODEL` | AI model used for generating responses |
| `FRONTEND_URL` | Allowed frontend origin for CORS |
| `VITE_API_URL` | Backend URL used by the React frontend |

**Security:** Never commit `.env` files or expose API keys in public repositories.

## 🎯 Project Objective

The main objective of this project is to create an interactive, AI-powered alternative to a traditional resume.

It demonstrates practical implementation of:

- Full-stack web development.
- Large Language Model (LLM) integration.
- Prompt engineering.
- API development and integration.
- Real-time streaming responses.
- Database management.
- Frontend and backend deployment.

## 👨‍💻 Developer

**Ravi Raj Kumar**

B.Tech – Electronics and Communication Engineering  
Indian Institute of Information Technology, Bhagalpur

- GitHub: [@raviraj1213](https://github.com/raviraj1213)
- Portfolio: [AI Portfolio Chatbot](https://ai-portfolio-chatbot-gamma.vercel.app)

---

⭐ If you find this project interesting, feel free to explore the live demo and connect with me!git add README.md
git add .gitignore
