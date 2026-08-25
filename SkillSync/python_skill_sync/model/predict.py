import json
import pickle
from pathlib import Path
from typing import List

import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

from utils.preprocessing import parse_skill_string

BASE_DIR = Path(__file__).resolve().parents[1]
MODEL_PATH = BASE_DIR / "model" / "skill_model.pkl"


def load_model():
    with open(MODEL_PATH, "rb") as fh:
        payload = pickle.load(fh)
    return payload


def get_job_recommendations(skills: List[str], top: int = 3):
    payload = load_model()
    model = payload["model"]
    mlb = payload["mlb"]
    jobs = payload["jobs"]

    input_skills = parse_skill_string(skills)
    feature_vector = mlb.transform([input_skills])

    if feature_vector.sum() == 0:
        return [
            {
                "title": jobs[0]["title"],
                "category": jobs[0].get("category", "Career"),
                "score": 0,
                "missing_skills": jobs[0].get("skills", []),
                "recommendation": "Enter more relevant skills so SkillSync can match you to a career.",
                "courses": jobs[0].get("courses", []),
                "roadmap": jobs[0].get("roadmap", []),
                "description": jobs[0].get("description", ""),
            }
        ]

    distances, indices = model.kneighbors(feature_vector, n_neighbors=min(top, len(jobs)))
    scores = [round((1.0 - float(distance)) * 100, 1) for distance in distances[0]]

    recommendations = []
    for rank, (idx, score) in enumerate(zip(indices[0], scores), start=1):
        job = jobs[idx]
        missing = [skill for skill in job.get("skills", []) if skill not in input_skills]

        recommendations.append(
            {
                "rank": rank,
                "title": job["title"],
                "category": job.get("category", "Career"),
                "score": score,
                "skills": job.get("skills", []),
                "missing_skills": missing,
                "recommendation": (
                    f"SkillSync recommends {job['title']} because your skills match this role. "
                    f"Learn the missing skills: {', '.join(missing) or 'you already have most requirements.'}"
                ),
                "courses": job.get("courses", []),
                "roadmap": job.get("roadmap", []),
                "description": job.get("description", ""),
            }
        )

    return recommendations


def get_all_registered_skills():
    payload = load_model()
    return payload["skill_classes"]
