const fs = require("fs");
const path = require("path");
const natural = require("natural");

const DATA_PATH = path.join(__dirname, "..", "data", "jobs300.json");

const loadJobs = () => {
  const raw = fs.readFileSync(DATA_PATH, "utf8");
  return JSON.parse(raw);
};

const normalizeList = (values) => {
  return values
    .map((value) => String(value || "").trim())
    .filter(Boolean);
};

const buildDocument = (job) => {
  return [
    job.title || "",
    job.category || "",
    (job.skills || []).join(" "),
    (job.courses || []).join(" "),
  ]
    .join(" ")
    .toLowerCase();
};

const getMissingSkills = (jobSkills, userSkills) => {
  const normalizedUser = new Set(userSkills.map((skill) => skill.toLowerCase()));
  return jobSkills.filter((skill) => !normalizedUser.has(skill.toLowerCase()));
};

const rankJobs = (jobs, queryText, top) => {
  const tfidf = new natural.TfIdf();
  const documents = jobs.map((job) => buildDocument(job));
  documents.forEach((document) => tfidf.addDocument(document));

  const scores = [];
  tfidf.tfidfs(queryText.toLowerCase(), (index, measure) => {
    scores.push({ index, score: measure });
  });

  return scores
    .sort((a, b) => b.score - a.score)
    .slice(0, top)
    .map(({ index, score }, _, all) => ({
      job: jobs[index],
      score,
      maxScore: all.length ? all[0].score : 0,
    }));
};

const buildResult = (job, score, maxScore, skills) => ({
  id: job.id,
  title: job.title,
  category: job.category,
  match: maxScore > 0 ? Math.round((score / maxScore) * 1000) / 10 : 0,
  skills: job.skills || [],
  missingSkills: getMissingSkills(job.skills || [], skills),
  courses: job.courses || [],
  roadmap: job.roadmap || [],
  description: job.description || "",
});

const searchJobs = (query, skills, top = 12) => {
  const queryLower = (query || "").trim().toLowerCase();
  if (!queryLower) {
    return recommendJobs(skills, top);
  }

  const jobs = loadJobs();
  const normalizedSkills = normalizeList(skills);

  // Find direct case-insensitive substring matches on title or skills
  const substringMatches = jobs.filter((job) => {
    const titleMatch = (job.title || "").toLowerCase().includes(queryLower);
    const skillsMatch = (job.skills || []).some((skill) =>
      String(skill || "").toLowerCase().includes(queryLower)
    );
    return titleMatch || skillsMatch;
  });

  let matchedJobs = substringMatches;
  let useFallback = false;
  if (matchedJobs.length === 0) {
    matchedJobs = jobs;
    useFallback = true;
  }

  const queryText = [query, ...normalizedSkills].join(" ").trim();
  const filtered = rankJobs(matchedJobs, queryText, top);
  
  return filtered.map(({ job, score, maxScore }) => {
    let finalScore = score;
    let finalMaxScore = maxScore;
    if (!useFallback && finalMaxScore === 0) {
      finalScore = 1;
      finalMaxScore = 1;
    }
    return buildResult(job, finalScore, finalMaxScore, normalizedSkills);
  });
};

const recommendJobs = (skills, top = 12) => {
  const jobs = loadJobs();
  const normalizedSkills = normalizeList(skills);
  const queryText = normalizedSkills.join(" ").trim();
  const filtered = rankJobs(jobs, queryText, top);
  return filtered.map(({ job, score, maxScore }) => buildResult(job, score, maxScore, normalizedSkills));
};

module.exports = {
  searchJobs,
  recommendJobs,
};
