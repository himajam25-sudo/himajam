import json
import pickle
from pathlib import Path

from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import MultiLabelBinarizer

BASE_DIR = Path(__file__).resolve().parents[1]
DATA_PATH = BASE_DIR / "data" / "jobs.json"
MODEL_PATH = BASE_DIR / "model" / "skill_model.pkl"


def load_jobs():
    with open(DATA_PATH, "r", encoding="utf-8") as fh:
        return json.load(fh)


def build_feature_matrix(jobs):
    all_skills = [job.get("skills", []) for job in jobs]
    mlb = MultiLabelBinarizer(sparse_output=False)
    X = mlb.fit_transform(all_skills)
    y = [job["title"] for job in jobs]
    return X, y, mlb


def train():
    jobs = load_jobs()
    X, y, mlb = build_feature_matrix(jobs)

    model = KNeighborsClassifier(n_neighbors=3, metric="cosine")
    model.fit(X, y)

    payload = {
        "model": model,
        "mlb": mlb,
        "jobs": jobs,
        "skill_classes": mlb.classes_.tolist(),
    }

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(MODEL_PATH, "wb") as fh:
        pickle.dump(payload, fh)

    print(f"Trained SkillSync model with {len(jobs)} jobs and saved to {MODEL_PATH}")


if __name__ == "__main__":
    train()
