# SkillSync 🚀

AI-Powered Career Guidance & Skill Analysis Platform

---

## 📖 1. Project Title
**SkillSync** — Intelligent Skill Analysis & Career Guidance Platform

---

## 🎯 2. Project Overview
**SkillSync** is a full-stack, AI-driven educational platform designed to analyze user skill sets, identify technical skill gaps, recommend personalized career roadmaps, and match candidates with relevant job roles using intelligent machine learning algorithms.

---

## ❓ 3. Problem Statement
Students and job seekers often struggle to align their technical capabilities with rapidly evolving industry demands. Traditional job platforms only perform keyword search, failing to provide tailored learning paths, gap analysis, or dynamic suitability scoring based on actual skills. SkillSync bridges this gap by offering automated skill evaluation, gap analysis, visual roadmaps, and intelligent job matching.

---

## ✨ 4. Features
- 🔐 **User Authentication & Authorization**: Secure signup, login, password encryption using `bcryptjs`, and JWT session tokens.
- 🎯 **AI Skill Matching & Gap Analysis**: Algorithmic assessment comparing student skills against 300+ detailed job profiles.
- 🗺️ **Interactive Career Roadmaps**: Personalized step-by-step learning milestones to bridge identified skill gaps.
- 📊 **User & Admin Dashboards**: Complete overview of saved roadmaps, skills, recommendations, job postings, and user metrics.
- 🛡️ **Role-Based Admin Management**: Admin portal for managing job listings, updating system settings, and reviewing student analytics.
- 🤖 **Python ML Pipeline**: Integrated machine learning scripts for skill scoring and TF-IDF/Natural Language processing.

---

## 🛠️ 5. Technologies Used
- **Frontend**: HTML5, Vanilla CSS3 (Custom Glassmorphic Theme), Modern JavaScript (ES6+), Inter Font
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (via Mongoose) / Local JSON Data Store
- **Security & Auth**: JSON Web Tokens (`jsonwebtoken`), Password Hashing (`bcryptjs`), CORS middleware
- **Machine Learning & NLP**: Python 3 (scikit-learn, pandas, numpy), `natural` NLP library (Node.js)
- **Deployment & Tooling**: Dotenv environment config, Streamlit (optional Python UI)

---

## 🏗️ 6. Project Architecture
```text
┌─────────────────┐       HTTP / REST API      ┌──────────────────┐
│  Browser Client │ ─────────────────────────> │  Express Backend │
│  (HTML/CSS/JS)  │ <───────────────────────── │    (server.js)   │
└─────────────────┘                            └────────┬─────────┘
                                                        │
                         ┌──────────────────────────────┼──────────────────────────────┐
                         ▼                              ▼                              ▼
                 ┌───────────────┐              ┌───────────────┐              ┌───────────────┐
                 │ Auth & Routes │              │  JSON / Mongo │              │   Python ML   │
                 │ (/auth,/jobs) │              │  Data Models  │              │    Engine     │
                 └───────────────┘              └───────────────┘              └───────────────┘
```

---

## 📁 7. Folder Structure
```text
SkillSync/
├── README.md               # Complete project documentation
├── .env.example            # Environment variables placeholder configuration
├── .gitignore              # Git exclusion rules
├── package.json            # Node.js dependencies & npm scripts
├── package-lock.json       # Locked dependency tree
├── requirements.txt        # Python ML dependency package list
├── server.js               # Node Express server entry point
├── generate.js             # Data generator script for 300+ job roles
├── fix-auth.js             # Maintenance & auth validation utility script
├── add-test-admin.js       # Admin user setup utility script
├── controllers/            # Route business logic (admin, auth, job, user)
├── middleware/             # Security & JWT middleware (adminAuth, authMiddleware)
├── models/                 # Data schemas (User.js)
├── routes/                 # Express API endpoints (/auth, /admin, /jobs, /users)
├── utils/                  # Matching algorithm logic (match.js)
├── data/                   # Data storage files (jobs.json, users.json, settings.json)
├── public/                 # Static web client (HTML pages, CSS styling, JS logic, logo)
├── ml/                     # JavaScript & Python ML algorithms (js_model.js, ml_model.py)
└── python_skill_sync/      # Standalone Python ML pipeline & Streamlit application
```

---

## ⚡ 8. Installation Requirements
- **Node.js**: v16.x or higher
- **npm**: v8.x or higher
- **Python**: v3.9 or higher (required for ML script executions)
- **MongoDB** *(Optional)*: Local MongoDB instance or MongoDB Atlas connection URI

---

## 🚀 9. Installation Steps

1. **Clone the repository**:
   ```bash
   git clone https://github.com/himajam25-sudo/himajam.git
   cd himajam/SkillSync
   ```

2. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

3. **Install Python dependencies** *(Optional, for ML module)*:
   ```bash
   pip install -r requirements.txt
   ```

---

## 🔑 10. Environment-Variable Setup

1. Copy `.env.example` to create your own `.env` file:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and fill in your custom environment configurations:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/skillsync
   JWT_SECRET=your_jwt_secret_key_here
   ADMIN_KEY=your_admin_secret_key_here
   PORT=3000
   ```

---

## 💻 11. How to Run the Frontend
The frontend is statically served by the Express backend server. Once the server is running, open your web browser and navigate to:
```text
http://localhost:3000
```
Key pages:
- **Landing Page**: `http://localhost:3000/index.html`
- **User Dashboard**: `http://localhost:3000/dashboard.html`
- **User Login / Register**: `http://localhost:3000/user-login.html`
- **Admin Dashboard**: `http://localhost:3000/admin-dashboard.html`

---

## ⚙️ 12. How to Run the Backend

Start the Node.js Express application:
```bash
npm start
```
Or run directly:
```bash
node server.js
```
The console will display:
```text
Server running on http://localhost:3000
```

---

## 🤖 13. How to Run the ML Component

To generate or recalculate skill match scores via Python:
```bash
python ml/ml_model.py
```
To run the standalone Python Streamlit dashboard *(if configured)*:
```bash
cd python_skill_sync
streamlit run streamlit_app.py
```

---

## 🖼️ 14. Screenshots Section

| Landing Page | User Dashboard |
| :---: | :---: |
| ![Landing Page Placeholder](SkillSync/public/logo.svg) | ![Dashboard Placeholder](SkillSync/public/logo.svg) |

---

## 🔮 15. Future Improvements
- 🤖 Integration with LLM APIs (OpenAI/Gemini) for real-time natural language career counseling.
- 📱 Responsive Mobile App (React Native or Flutter).
- 🏆 Verified Certification Badges and automated resume parsing (PDF/Word parsing).
- 🏢 Direct Employer Portal for candidate sourcing based on match score threshold.

---

## 👤 16. Author Section
- **Author**: M. Himaja
- **GitHub**: [@himajam25-sudo](https://github.com/himajam25-sudo)
- **Repository**: [himajam / SkillSync](https://github.com/himajam25-sudo/himajam)
