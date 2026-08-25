# SkillSync (Python)

SkillSync is a Python-only career guidance platform with machine learning-driven job recommendations and AI-generated roadmap images.

## Features

- Job recommendation engine that maps skills to roles
- Skill gap analysis and personalized career reasoning
- AI-generated roadmap images using OpenAI DALL-E
- Flask backend API for `/recommend` and other endpoints
- Optional Streamlit frontend for interactive use
- Optional user login using SQLite

## Structure

- `app.py` — Flask backend API
- `model/train_model.py` — ML training script
- `model/predict.py` — skill recommendation engine
- `utils/preprocessing.py` — text and skill parsing helpers
- `utils/database.py` — SQLite user authentication helpers
- `data/jobs.json` — job / skill dataset

## Setup

1. Change to the Python project folder:

   ```bash
   cd python_skill_sync
   ```

2. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

3. Set OpenAI API key (for roadmap images):

   ```bash
   export OPENAI_API_KEY="your-api-key-here"
   ```

4. Train the model:

   ```bash
   python model/train_model.py
   ```

5. Run the Flask app:

   ```bash
   python app.py
   ```

6. Open the optional Streamlit UI:

   ```bash
   streamlit run streamlit_app.py
   ```

## API Endpoints

- `POST /api/recommend` — recommend jobs from skill input
- `POST /api/generate-roadmap-image` — generate AI roadmap image for a job title
- `GET /api/skills` — get all registered skills
- `POST /api/register` — create a user account
- `POST /api/login` — authenticate a user

## Notes

- The recommendation engine is powered by `scikit-learn` and `numpy`.
- Roadmap images are generated using OpenAI's DALL-E API.
- The project uses SQLite for optional user login storage.
