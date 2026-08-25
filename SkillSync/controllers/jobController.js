const fs = require("fs");
const path = require("path");
const { normalizeSkills, missingSkills } = require("../utils/match");
const { recommendJobs: jsRecommendJobs, searchJobs: jsSearchJobs } = require("../ml/js_model");
const { recommendJobs: pyRecommendJobs, searchJobs: pySearchJobs } = require("../ml/python_model");

const dataFile = path.join(__dirname, "..", "data", "jobs300.json");

const usePythonModel = async (action, query, skills, top = 12) => {
  try {
    if (action === "recommend") {
      return await pyRecommendJobs(skills, top);
    }
    return await pySearchJobs(query, skills, top);
  } catch (error) {
    console.warn("Python model failed, falling back to JS model:", error.message);
    if (action === "recommend") {
      return jsRecommendJobs(skills, top);
    }
    return jsSearchJobs(query, skills, top);
  }
};

exports.recommend = async (req, res) => {
  const skills = normalizeSkills(req.body.skills);
  if (!skills.length) {
    return res.status(400).json({ error: "Add at least one skill before requesting recommendations." });
  }

  try {
    const jobs = await usePythonModel("recommend", "", skills, 12);
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ error: error.message || "Recommendation engine failed." });
  }
};

exports.search = async (req, res) => {
  const query = (req.body.query || "").trim();
  const skills = normalizeSkills(req.body.skills);
  
  try {
    let jobs;
    if (!query) {
      jobs = await usePythonModel("recommend", "", skills, 12);
    } else {
      jobs = await usePythonModel("search", query, skills, 12);
    }
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ error: error.message || "Search engine failed." });
  }
};

exports.details = (req, res) => {
  const jobId = req.params.id;
  const userSkills = normalizeSkills((req.query.skills || "").split(","));
  try {
    const jobs = JSON.parse(fs.readFileSync(dataFile, "utf8"));
    const job = jobs.find((item) => String(item.id) === String(jobId));
    if (!job) {
      return res.status(404).json({ error: "Job not found." });
    }
    const completeJob = { ...job, missingSkills: missingSkills(job.skills, userSkills) };
    res.json(completeJob);
  } catch (error) {
    res.status(500).json({ error: "Unable to load job details." });
  }
};
