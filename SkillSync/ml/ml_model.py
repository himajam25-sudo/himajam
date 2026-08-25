#!/usr/bin/env python3
import argparse
import json
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

BASE_DIR = Path(__file__).resolve().parents[1]
DATA_PATH = BASE_DIR / "data" / "jobs300.json"


def load_jobs():
    with open(DATA_PATH, "r", encoding="utf8") as file:
        return json.load(file)


def normalize_list(values):
    return [str(value).strip() for value in values if value]


def build_document(job):
    return " ".join([job.get("title", ""), job.get("category", ""), " ".join(job.get("skills", [])), " ".join(job.get("courses", []))])


def get_missing_skills(job_skills, user_skills):
    normalized_user = {skill.lower() for skill in normalize_list(user_skills)}
    return [skill for skill in job_skills if skill.lower() not in normalized_user]


def search_jobs(query, skills, top):
    query_lower = str(query or "").strip().lower()
    if not query_lower:
        return recommend_jobs(skills, top)

    jobs = load_jobs()
    
    # Direct case-insensitive substring matches
    substring_matches = []
    for job in jobs:
        title_match = query_lower in str(job.get("title") or "").lower()
        skills_match = any(query_lower in str(skill or "").lower() for skill in job.get("skills", []))
        if title_match or skills_match:
            substring_matches.append(job)

    matched_jobs = substring_matches
    use_fallback = False
    if not matched_jobs:
        matched_jobs = jobs
        use_fallback = True

    # Vectorize and compare similarity
    documents = [build_document(job) for job in matched_jobs]
    vectorizer = TfidfVectorizer(lowercase=True, stop_words="english")
    try:
        job_vectors = vectorizer.fit_transform(documents)
        query_text = " ".join([query] + skills)
        query_vec = vectorizer.transform([query_text])
        similarities = cosine_similarity(query_vec, job_vectors).flatten()
    except Exception:
        similarities = [0.0] * len(matched_jobs)

    items = []
    sorted_pairs = sorted(zip(matched_jobs, similarities), key=lambda item: item[1], reverse=True)[:top]
    for job, score in sorted_pairs:
        final_score = score
        if not use_fallback and max(similarities, default=0.0) == 0.0:
            final_score = 1.0
        
        items.append({
            "id": job.get("id"),
            "title": job.get("title"),
            "category": job.get("category"),
            "match": round(final_score * 100, 1),
            "skills": job.get("skills", []),
            "missingSkills": get_missing_skills(job.get("skills", []), skills),
            "courses": job.get("courses", []),
            "roadmap": job.get("roadmap", []),
            "description": job.get("description", "")
        })
    return items


def recommend_jobs(skills, top):
    jobs = load_jobs()
    documents = [build_document(job) for job in jobs]
    vectorizer = TfidfVectorizer(lowercase=True, stop_words="english")
    job_vectors = vectorizer.fit_transform(documents)

    skills_text = " ".join(skills)
    query_vec = vectorizer.transform([skills_text])
    similarities = cosine_similarity(query_vec, job_vectors).flatten()

    items = []
    for job, score in sorted(zip(jobs, similarities), key=lambda item: item[1], reverse=True)[:top]:
        items.append({
            "id": job.get("id"),
            "title": job.get("title"),
            "category": job.get("category"),
            "match": round(score * 100, 1),
            "skills": job.get("skills", []),
            "missingSkills": get_missing_skills(job.get("skills", []), skills),
            "courses": job.get("courses", []),
            "roadmap": job.get("roadmap", []),
            "description": job.get("description", "")
        })
    return items


def build_response(args):
    skills = [skill.strip() for skill in args.skills.split(",") if skill.strip()]
    if args.action == "recommend":
        return recommend_jobs(skills, args.top)
    return search_jobs(args.query, skills, args.top)


def main():
    parser = argparse.ArgumentParser(description="SkillSync AI recommender")
    parser.add_argument("action", choices=["recommend", "search"], help="Action to perform")
    parser.add_argument("--skills", default="", help="Comma-separated list of user skills")
    parser.add_argument("--query", default="", help="Search query for a job role")
    parser.add_argument("--top", type=int, default=10, help="Number of results to return")

    args = parser.parse_args()
    response = build_response(args)
    print(json.dumps(response, indent=2))


if __name__ == "__main__":
    main()
