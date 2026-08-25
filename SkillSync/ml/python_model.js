const { execFile } = require("child_process");
const path = require("path");

const pythonExecutable = process.env.PYTHON || process.env.PYTHON_PATH || "python";
const scriptPath = path.join(__dirname, "ml_model.py");

const runPythonModel = (action, { query = "", skills = [], top = 12 } = {}) => {
  return new Promise((resolve, reject) => {
    const args = [scriptPath, action, "--skills", skills.join(","), "--top", String(top)];
    if (query) {
      args.push("--query", String(query));
    }

    execFile(pythonExecutable, args, { cwd: path.dirname(scriptPath), maxBuffer: 10 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error) {
        return reject(new Error(stderr || error.message));
      }

      try {
        const result = JSON.parse(stdout);
        resolve(result);
      } catch (parseError) {
        reject(new Error(`Unable to parse Python model output: ${parseError.message}`));
      }
    });
  });
};

const recommendJobs = async (skills, top = 12) => {
  return runPythonModel("recommend", { skills, top });
};

const searchJobs = async (query, skills, top = 12) => {
  return runPythonModel("search", { query, skills, top });
};

module.exports = {
  recommendJobs,
  searchJobs,
};
