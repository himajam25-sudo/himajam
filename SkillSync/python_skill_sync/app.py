from flask import Flask, jsonify, request, send_file
from flask_cors import CORS
import os
from io import BytesIO

from model.predict import get_job_recommendations, get_all_registered_skills
from utils.database import authenticate_user, init_db, register_user
from utils.preprocessing import parse_skills_from_form

try:
    from openai import OpenAI
    api_key = os.getenv("OPENAI_API_KEY")
    if api_key:
        client = OpenAI(api_key=api_key)
    else:
        client = None
except ImportError:
    client = None

app = Flask(__name__)
CORS(app)

init_db()


@app.route("/api/recommend", methods=["POST"])
def recommend():
    payload = request.get_json(silent=True) or {}
    raw_skills = payload.get("skills", "")
    skills = parse_skills_from_form(raw_skills)

    if not skills:
        return jsonify({"error": "Please submit at least one skill."}), 400

    recommendations = get_job_recommendations(skills, top=5)
    return jsonify({"skills": skills, "recommendations": recommendations})


@app.route("/api/chat", methods=["POST"])
def chat():
    return jsonify({"error": "Chat feature is not available."}), 404


@app.route("/api/generate-roadmap-image", methods=["POST"])
def generate_roadmap_image():
    if not client:
        return jsonify({"error": "OpenAI client not available. Set OPENAI_API_KEY environment variable."}), 500

    payload = request.get_json(silent=True) or {}
    job_title = payload.get("job_title", "").strip()

    if not job_title:
        return jsonify({"error": "Job title is required."}), 400

    prompt = f"Create a visual career roadmap infographic for becoming a {job_title}. Include steps like learning fundamentals, gaining experience, certifications, and career progression. Use a clean, professional design with icons and arrows showing the path."

    try:
        response = client.images.generate(
            model="dall-e-3",
            prompt=prompt,
            size="1024x1024",
            quality="standard",
            n=1,
        )
        image_url = response.data[0].url
        return jsonify({"image_url": image_url})
    except Exception as e:
        return jsonify({"error": f"Failed to generate image: {str(e)}"}), 500


@app.route("/api/register", methods=["POST"])
def register():
    payload = request.get_json(silent=True) or {}
    username = payload.get("username", "").strip()
    password = payload.get("password", "").strip()

    if not username or not password:
        return jsonify({"error": "Username and password are required."}), 400

    success = register_user(username, password)
    if not success:
        return jsonify({"error": "Username already exists."}), 409

    return jsonify({"message": "Registration successful."})


@app.route("/api/login", methods=["POST"])
def login():
    payload = request.get_json(silent=True) or {}
    username = payload.get("username", "").strip()
    password = payload.get("password", "").strip()

    if not username or not password:
        return jsonify({"error": "Username and password are required."}), 400

    authenticated = authenticate_user(username, password)
    if not authenticated:
        return jsonify({"error": "Invalid credentials."}), 401

    return jsonify({"message": "Login successful."})


@app.route("/", methods=["GET"])
def index():
    return jsonify({"message": "SkillSync Python API is running."})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
