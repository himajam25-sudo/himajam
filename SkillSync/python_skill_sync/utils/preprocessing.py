import re

SKILL_SPLIT_PATTERN = r"[,;|/\\]+|\band\b|\bor\b"
KNOWN_ACRONYMS = {
    "sql",
    "api",
    "aws",
    "ci",
    "cd",
    "ui",
    "ux",
    "nlp",
    "ai",
    "gpu",
    "html",
    "css",
    "js",
    "json",
    "docker",
    "kubernetes",
}


def clean_skill_text(text):
    if not text:
        return ""

    cleaned = re.sub(r"[^a-zA-Z0-9\s]+", " ", text)
    cleaned = re.sub(r"\s+", " ", cleaned)
    return cleaned.strip().lower()


def normalize_skill_token(token):
    token = token.strip()
    if not token:
        return ""

    lower = token.lower()
    if lower in KNOWN_ACRONYMS:
        return lower.upper()

    parts = [word.strip() for word in token.split() if word.strip()]
    return " ".join(word.upper() if word.isupper() else word.title() for word in parts)


def parse_skill_string(input_value):
    if not input_value:
        return []

    if isinstance(input_value, list):
        parts = [str(item) for item in input_value]
    else:
        parts = re.split(SKILL_SPLIT_PATTERN, str(input_value))

    skills = []
    for part in parts:
        part = clean_skill_text(part)
        if not part:
            continue
        normalized = normalize_skill_token(part)
        if normalized:
            skills.append(normalized)

    return list(dict.fromkeys(skills))


def parse_skills_from_form(data):
    if isinstance(data, list):
        return parse_skill_string(data)
    if isinstance(data, str):
        return parse_skill_string(data)
    return []
