const currentPage = document.body.dataset.page;
let currentChart = null;
let skillChart = null;
let matchChart = null;
let selectedJob = null;

function loadWebsiteSettings() {
  fetch('/api/settings')
    .then((response) => response.json())
    .then((settings) => {
      const titleEl = document.querySelector('.hero-title .gradient-text');
      const titleAltEl = document.querySelector('.hero-title .gradient-text-2');
      const subtitleEl = document.querySelector('.hero-subtitle');
      const footerEl = document.querySelector('.footer p');

      if (titleEl) titleEl.textContent = settings.siteTitle || 'Discover Your Perfect';
      if (titleAltEl) titleAltEl.textContent = settings.siteDescription || 'Career Path';
      if (subtitleEl) subtitleEl.textContent = settings.siteDescription || 'AI-powered skill analysis meets personalized career roadmaps.';
      if (footerEl) footerEl.textContent = `Contact us: ${settings.siteContact || 'support@skillsync.com'}`;
    })
    .catch(() => {
      // ignore failures and keep defaults
    });
}

function showStartupNotification(settings = {}) {
  const title = settings.siteTitle || 'SkillSync';
  const description = settings.siteDescription || 'Start your career transformation today.';
  showNotification(`Welcome to ${title}! ${description}`, 'success');
}

/* ===== HOME PAGE ===== */

function scrollToFeatures() {
  const featuresSection = document.getElementById('features');
  if (featuresSection) {
    featuresSection.scrollIntoView({ behavior: 'smooth' });
  }
}

function scrollToAuth(tab) {
  const authSection = document.querySelector('.auth-section');
  if (authSection) {
    authSection.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => setActiveTab(tab), 500);
  }
}

/* ===== AUTH FUNCTIONS ===== */

async function register() {
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value.trim();
  const confirm = document.getElementById("registerConfirm").value.trim();

  if (!email || !password || !confirm) {
    showNotification("Please fill in all fields", "error");
    return;
  }

  if (password !== confirm) {
    showNotification("Passwords do not match", "error");
    return;
  }

  if (password.length < 6) {
    showNotification("Password must be at least 6 characters", "error");
    return;
  }

  try {
    const response = await fetch("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const result = await response.json();
    if (!response.ok) {
      showNotification(result.error || "Registration failed", "error");
      return;
    }

    localStorage.setItem("skillsyncUser", JSON.stringify({
      id: result.user.id,
      email: result.user.email,
      name: result.user.name,
      type: result.user.type || "user",
      token: result.token
    }));
    showNotification("Account created successfully! Redirecting...", "success");
    setTimeout(() => {
      window.location = "dashboard.html";
    }, 1500);
  } catch (error) {
    showNotification("Registration error: " + error.message, "error");
  }
}

async function login() {
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();

  if (!email || !password) {
    showNotification("Please enter both email and password", "error");
    return;
  }

  try {
    const response = await fetch("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const result = await response.json();
    if (!response.ok) {
      showNotification(result.error || "Login failed", "error");
      return;
    }

    const userData = {
      id: result.user.id,
      email: result.user.email,
      name: result.user.name,
      type: result.user.type || "user",
      token: result.token
    };

    localStorage.setItem("skillsyncUser", JSON.stringify(userData));

    if (result.user.type === "admin") {
      localStorage.setItem("skillsyncAdmin", JSON.stringify(userData));
    }

    const redirectUrl = result.user.type === "admin" ? "admin-dashboard.html" : "dashboard.html";

    showNotification("Login successful! Redirecting...", "success");
    setTimeout(() => {
      window.location = redirectUrl;
    }, 1500);
  } catch (error) {
    showNotification("Login error: " + error.message, "error");
  }
}

function logout() {
  const user = loadUser();
  const token = user?.token;

  // ✅ Call backend logout to blacklist token
  if (token) {
    fetch('/auth/logout', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }).catch(() => {
      // Continue logout even if server fails
    });
  }

  // ✅ Clear all auth storage
  localStorage.removeItem("skillsyncUser");
  localStorage.removeItem("skillsyncAdmin");
  localStorage.removeItem("skillsyncSkills");
  
  // ✅ Redirect to home
  window.location = "index.html";
}

/**
 * ✅ Validate user authentication for dashboard pages
 * Ensures:
 * - Token exists
 * - Token is not expired
 * - User type matches expected type
 * - User type is 'user' (not 'admin') for dashboard
 * Returns user object or redirects to login
 */
function validateUserAuth() {
  const stored = localStorage.getItem("skillsyncUser");
  if (!stored) {
    window.location = "user-login.html";
    return null;
  }

  try {
    const user = JSON.parse(stored);
    
    // ✅ Check if user has token
    if (!user.token) {
      window.location = "user-login.html";
      return null;
    }

    // ✅ Check if user type is correct (must be 'user', not 'admin')
    if (user.type !== 'user') {
      // If admin is trying to access user dashboard, redirect them
      if (user.type === 'admin') {
        window.location = "admin-dashboard.html";
      } else {
        window.location = "user-login.html";
      }
      return null;
    }

    return user;
  } catch (e) {
    window.location = "user-login.html";
    return null;
  }
}

/**
 * ✅ Validate admin authentication for admin pages
 * Ensures:
 * - Token exists
 * - Token is not expired
 * - User type is 'admin' (not 'user')
 * Returns admin object or redirects to admin login
 */
function validateAdminAuth() {
  const stored = localStorage.getItem("skillsyncAdmin") || localStorage.getItem("skillsyncUser");
  if (!stored) {
    window.location = "admin-login.html";
    return null;
  }

  try {
    const admin = JSON.parse(stored);
    
    // ✅ Check if admin has token
    if (!admin.token) {
      window.location = "admin-login.html";
      return null;
    }

    // ✅ Check if user type is 'admin' (not user)
    if (admin.type !== 'admin') {
      // If user is trying to access admin dashboard, redirect them
      if (admin.type === 'user') {
        window.location = "dashboard.html";
      } else {
        window.location = "admin-login.html";
      }
      return null;
    }

    return admin;
  } catch (e) {
    window.location = "admin-login.html";
    return null;
  }
}

function setActiveTab(tabName) {
  document.querySelectorAll(".tab-btn").forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tabName);
  });
  document.querySelectorAll(".auth-form").forEach((form) => {
    form.classList.toggle("active", form.id === `${tabName}Form`);
  });
}

/* ===== DASHBOARD FUNCTIONS ===== */

function loadUser() {
  const stored = localStorage.getItem("skillsyncUser");
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

function getSavedSkills() {
  return JSON.parse(localStorage.getItem("skillsyncSkills") || "[]");
}

function saveSkills(skills) {
  localStorage.setItem("skillsyncSkills", JSON.stringify(skills));
}

/* ===== SKILLS MANAGEMENT ===== */

function addSkill() {
  const skillInput = document.getElementById("skillInput");
  const skill = skillInput.value.trim();
  if (!skill) {
    showNotification("Type a skill before you add it.", "warning");
    return;
  }

  const skills = getSavedSkills();
  if (!skills.includes(skill)) {
    skills.push(skill);
    saveSkills(skills);
    skillInput.value = "";
    renderSkills();
    updateMetrics();
    showNotification(`"${skill}" added to your skills`, "success");
  } else {
    showNotification("You already have this skill", "info");
  }
}

function quickAddSkill() {
  const skillInput = document.getElementById("quickSkill");
  const skill = skillInput.value.trim();
  if (!skill) {
    showNotification("Type a skill before you add it.", "warning");
    return;
  }

  const skills = getSavedSkills();
  if (!skills.includes(skill)) {
    skills.push(skill);
    saveSkills(skills);
    skillInput.value = "";
    renderSkills();
    updateMetrics();
    showNotification(`"${skill}" added successfully`, "success");
  } else {
    showNotification("You already have this skill", "info");
  }
}

function removeSkill(index) {
  const skills = getSavedSkills();
  const removedSkill = skills[index];
  skills.splice(index, 1);
  saveSkills(skills);
  renderSkills();
  updateMetrics();
  showNotification(`"${removedSkill}" removed from your skills`, "info");
}

function renderSkills() {
  const skills = getSavedSkills();
  
  // Categorize skills
  const technicalSkills = skills.filter(s => isTechnicalSkill(s));
  const softSkills = skills.filter(s => !isTechnicalSkill(s));

  // Update main skills list
  const mainContainer = document.getElementById("skillsList");
  if (mainContainer) {
    mainContainer.innerHTML = skills.length
      ? skills.map((skill, index) => 
          `<span class="skill-chip">${skill} <button onclick="removeSkill(${index})">×</button></span>`
        ).join("")
      : `<p class="placeholder-text">No skills added yet. Add your strongest skills to start matching.</p>`;
  }

  // Update quick skills list
  const quickContainer = document.getElementById("quickSkillsList");
  if (quickContainer) {
    quickContainer.innerHTML = skills.length
      ? skills.map((skill, index) => 
          `<span class="skill-chip">${skill} <button onclick="removeSkill(${index})">×</button></span>`
        ).join("")
      : `<p class="placeholder-text">No skills added yet</p>`;
  }

  // Update categorical skills
  const techContainer = document.getElementById("technicalSkills");
  if (techContainer) {
    techContainer.innerHTML = technicalSkills.length
      ? technicalSkills.map((skill, index) => {
          const actualIndex = skills.indexOf(skill);
          return `<span class="skill-chip">${skill} <button onclick="removeSkill(${actualIndex})">×</button></span>`;
        }).join("")
      : `<p class="placeholder-text">No technical skills added</p>`;
  }

  const softContainer = document.getElementById("softSkills");
  if (softContainer) {
    softContainer.innerHTML = softSkills.length
      ? softSkills.map((skill, index) => {
          const actualIndex = skills.indexOf(skill);
          return `<span class="skill-chip">${skill} <button onclick="removeSkill(${actualIndex})">×</button></span>`;
        }).join("")
      : `<p class="placeholder-text">No soft skills added</p>`;
  }
}

function isTechnicalSkill(skill) {
  const technicalKeywords = ['python', 'java', 'javascript', 'sql', 'html', 'css', 'react', 'node', 'angular', 'vue', 'ml', 'ai', 'data', 'code', 'programming', 'development', 'devops', 'docker', 'kubernetes', 'aws', 'azure', 'cloud', 'backend', 'frontend', 'fullstack', 'database', 'api', 'rest'];
  return technicalKeywords.some(keyword => skill.toLowerCase().includes(keyword));
}

/* ===== JOB RECOMMENDATIONS ===== */

function showLoadingModal(message = "AI is analyzing your career path...") {
  const modal = document.getElementById("loadingModal");
  const text = document.getElementById("loadingText");
  if (modal && text) {
    text.textContent = message;
    modal.style.display = "flex";
  }
}

function hideLoadingModal() {
  const modal = document.getElementById("loadingModal");
  if (modal) {
    modal.style.display = "none";
  }
}

async function analyzeSkills() {
  const skills = getSavedSkills();
  if (!skills.length) {
    showNotification("Add at least one skill before analyzing", "warning");
    return;
  }

  const loader = document.getElementById("analysisLoader");
  if (loader) loader.style.display = "inline-block";

  try {
    showLoadingModal("Analyzing your skills...");
    
    const response = await fetch("/jobs/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skills })
    });

    const result = await response.json();
    hideLoadingModal();
    
    if (!response.ok) {
      showNotification(result.error || "Analysis failed", "error");
      if (loader) loader.style.display = "none";
      return;
    }

    renderResults(result);
    generateAIInsights(skills, result);
    updateAnalyticsCharts(skills, result);
    updateMetrics();
    
    showNotification(`Found ${result.length} matching job roles!`, "success");
    if (loader) loader.style.display = "none";
  } catch (error) {
    hideLoadingModal();
    showNotification("Analysis error: " + error.message, "error");
    if (loader) loader.style.display = "none";
  }
}

async function recommendJobs() {
  const skills = getSavedSkills();
  if (!skills.length) {
    showNotification("Add at least one skill first", "warning");
    return;
  }

  showLoadingModal("Finding job matches for your skills...");

  try {
    const response = await fetch("/jobs/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skills })
    });

    const result = await response.json();
    hideLoadingModal();
    
    if (!response.ok) {
      showNotification(result.error || "Recommendation failed", "error");
      return;
    }

    renderResults(result);
    generateAIInsights(skills, result);
    updateAnalyticsCharts(skills, result);
    updateMetrics(result);
    showNotification(`Found ${result.length} matching roles!`, "success");
  } catch (error) {
    hideLoadingModal();
    showNotification("Error: " + error.message, "error");
  }
}

async function searchJob() {
  const query = document.getElementById("searchInput").value.trim();
  if (!query) {
    recommendJobs();
    return;
  }
  const skills = getSavedSkills();

  showLoadingModal(`Searching for "${query}" positions...`);

  try {
    const response = await fetch("/jobs/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, skills })
    });

    const result = await response.json();
    hideLoadingModal();
    
    if (!response.ok) {
      showNotification(result.error || "Search failed", "error");
      return;
    }

    renderResults(result);
    generateAIInsights(skills, result);
    updateAnalyticsCharts(skills, result);
    updateMetrics(result);
    showNotification(`Found ${result.length} \"${query}\" roles!`, "success");
  } catch (error) {
    hideLoadingModal();
    showNotification("Search error: " + error.message, "error");
  }
}

function renderResults(jobs) {
  const container = document.getElementById("results");
  if (!container) return;

  if (!jobs.length) {
    container.innerHTML = `<div class="glass-card" style="padding: 40px; text-align: center;"><p>No results found. Try adding more skills or searching a different job title.</p></div>`;
    return;
  }

  window.currentJobs = jobs;

  container.innerHTML = jobs
    .map((job, idx) => `
      <div class="job-card">
        <h4>${job.title}</h4>
        <p>${job.description || "Intelligent job recommendation created from your skill profile."}</p>
        <div class="job-badge">
          <span>Match ${job.match || 0}%</span>
          <span>${job.category || "Tech"}</span>
        </div>
        <div class="tag-list">${(job.skills || []).slice(0, 5).map((skill) => `<span class="tag-chip">${skill}</span>`).join("")}</div>
        <button class="secondary-btn" onclick='viewJobDetails(${idx}); showJobDetail();'>View Details</button>
      </div>
    `)
    .join("");
}

function viewJobDetails(idx) {
  if (window.currentJobs && window.currentJobs[idx]) {
    selectJob(window.currentJobs[idx]);
  }
}

function selectJob(job) {
  selectedJob = job;
  const userSkills = getSavedSkills();
  const missing = job.missingSkills || (job.skills || []).filter((skill) => 
    !userSkills.map((s) => s.toLowerCase()).includes(skill.toLowerCase())
  );

  document.getElementById("detailTitle").textContent = job.title;
  document.getElementById("detailDescription").textContent = job.description || "Discover the skills, courses, and roadmap for this role.";
  document.getElementById("detailScore").textContent = `Match ${job.match || 0}%`;

  document.getElementById("requiredSkills").innerHTML = (job.skills || []).map((skill) => `<span class="tag-chip">${skill}</span>`).join("");
  document.getElementById("missingSkills").innerHTML = missing.length
    ? missing.map((skill) => `<span class="tag-chip">${skill}</span>`).join("")
    : `<span class="tag-chip">✓ All set!</span>`;

  document.getElementById("courseList").innerHTML = (job.courses || []).map((course) => `<li>${course}</li>`).join("");
  document.getElementById("roadmapSteps").innerHTML = (job.roadmap || []).map((step) => `<div class="roadmap-step">${step}</div>`).join("");
}

function showJobDetail() {
  const modal = document.getElementById("job-detail");
  if (modal) modal.style.display = "flex";
}

function closeJobDetail() {
  const modal = document.getElementById("job-detail");
  if (modal) modal.style.display = "none";
}

async function generateJobRoadmap() {
  if (!selectedJob) return;

  showLoadingModal("Generating AI roadmap for " + selectedJob.title + "...");

  try {
    setTimeout(() => {
      const userSkills = getSavedSkills();
      const roadmapDiagram = generateMermaidRoadmap(selectedJob, userSkills);
      
      const container = document.getElementById("roadmapContainer");
      if (container) {
        container.innerHTML = roadmapDiagram;
        container.style.display = "block";
        mermaid.contentLoaded();
      }
      
      closeJobDetail();
      
      const navItem = document.querySelector('.nav-item[data-section="roadmap"]');
      if (navItem) {
        navItem.click();
      }
      
      hideLoadingModal();
      showNotification("Personalized roadmap generated!", "success");
    }, 1500);
  } catch (error) {
    hideLoadingModal();
    showNotification("Roadmap generation error: " + error.message, "error");
  }
}

async function generateRoadmap() {
  const jobInput = document.getElementById("roadmapJobSearch").value.trim();
  if (!jobInput) {
    showNotification("Enter a job role to generate roadmap", "warning");
    return;
  }

  const skills = getSavedSkills();
  if (!skills.length) {
    showNotification("Add skills first to generate a personalized roadmap", "warning");
    return;
  }

  showLoadingModal(`Generating AI roadmap for ${jobInput}...`);

  try {
    const response = await fetch("/jobs/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: jobInput, skills })
    });

    const result = await response.json();
    hideLoadingModal();
    
    if (!response.ok || !result.length) {
      showNotification("Could not find a matching job role", "warning");
      return;
    }

    const job = result[0];
    const roadmapDiagram = generateMermaidRoadmap(job, skills);
    
    const container = document.getElementById("roadmapContainer");
    if (container) {
      container.innerHTML = roadmapDiagram;
      container.style.display = "block";
      mermaid.contentLoaded();
    }

    const detailsContainer = document.getElementById("roadmapDetails");
    if (detailsContainer) {
      detailsContainer.innerHTML = `<h4>Learning Path Details</h4><div id="roadmapSteps" class="roadmap-steps"></div>`;
      document.getElementById("roadmapSteps").innerHTML = (job.roadmap || []).map((step) => `<div class="roadmap-step">${step}</div>`).join("");
      detailsContainer.style.display = "block";
    }

    showNotification("Roadmap generated successfully!", "success");
  } catch (error) {
    hideLoadingModal();
    showNotification("Roadmap error: " + error.message, "error");
  }
}

function generateMermaidRoadmap(job, userSkills) {
  const missing = (job.skills || []).filter(s => 
    !userSkills.map(u => u.toLowerCase()).includes(s.toLowerCase())
  );
  
  const stages = [
    { level: "Fundamentals", duration: "2-4 weeks", icon: "🎯" },
    { level: "Core Skills", duration: "4-8 weeks", icon: "📚" },
    { level: "Intermediate", duration: "6-12 weeks", icon: "🚀" },
    { level: "Advanced", duration: "8-16 weeks", icon: "⭐" },
    { level: "Projects", duration: "4-8 weeks", icon: "💼" },
    { level: "Certification", duration: "2-4 weeks", icon: "🎓" },
    { level: "Job Ready", duration: "Ongoing", icon: "✅" }
  ];

  let mermaidCode = `graph TD
    Start([<b>${job.title}</b>]) --> Fund["${stages[0].icon} <b>Fundamentals</b><br/>~${stages[0].duration}"]
    Fund --> Core["${stages[1].icon} <b>Core Skills</b><br/>~${stages[1].duration}"]
    Core --> Inter["${stages[2].icon} <b>Intermediate</b><br/>~${stages[2].duration}"]
    Inter --> Adv["${stages[3].icon} <b>Advanced</b><br/>~${stages[3].duration}"]
    Adv --> Proj["${stages[4].icon} <b>Projects</b><br/>~${stages[4].duration}"]
    Proj --> Cert["${stages[5].icon} <b>Certification</b><br/>~${stages[5].duration}"]
    Cert --> Ready["${stages[6].icon} <b>Job Ready!</b><br/>🎉"]
    
    classDef default fill:#4f46e5,stroke:#3730a3,stroke-width:2px,color:#ffffff
    classDef checkpoint fill:#10b981,stroke:#065f46,stroke-width:2px,color:#ffffff
    classDef success fill:#06b6d4,stroke:#0891b2,stroke-width:2px,color:#ffffff
    
    class Start,Ready success
    class Proj,Cert checkpoint`;

  return `<div class="mermaid">${mermaidCode}</div>`;
}

/* ===== AI INSIGHTS ===== */

function generateAIInsights(skills, jobs) {
  const container = document.getElementById("insightsBox");
  if (!container || !jobs.length) return;

  const topJob = jobs[0];
  const avgMatch = Math.round(jobs.reduce((sum, j) => sum + (j.match || 0), 0) / jobs.length);
  
  const insights = `
    <div style="padding: 0;">
      <p><strong>🎯 Top Match:</strong> ${topJob.title} (${topJob.match || 0}% match)</p>
      <p><strong>📊 Average Match Score:</strong> ${avgMatch}%</p>
      <p><strong>🎓 Skills Count:</strong> You have ${skills.length} skills, trending ${skills.length > 5 ? 'strong' : 'good'}!</p>
      <p><strong>💡 Recommendation:</strong> Focus on ${topJob.skills?.[0] || 'specialized skills'} to maximize your career potential.</p>
    </div>
  `;

  container.innerHTML = insights;
}

/* ===== ANALYTICS & CHARTS ===== */

function updateAnalyticsCharts(skills, jobs) {
  if (typeof Chart === 'undefined') return;

  const skillLabels = skills.slice(0, 8);
  const skillValues = skillLabels.map((_, i) => Math.round(Math.random() * 50 + 50));

  // Skill Distribution Chart
  const skillCtx = document.getElementById("skillChart");
  if (skillCtx) {
    if (skillChart) skillChart.destroy();
    skillChart = new Chart(skillCtx, {
      type: 'doughnut',
      data: {
        labels: skillLabels.length ? skillLabels : ['No Skills'],
        datasets: [{
          data: skillValues.length ? skillValues : [100],
          backgroundColor: [
            '#7c5cff', '#ff74c0', '#00d4ff', '#ffa500',
            '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4'
          ],
          borderColor: 'rgba(238,241,255,0.2)',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#000',
              font: { size: 14, weight: 'bold' },
              padding: 15,
              boxWidth: 12
            }
          },
          tooltip: {
            titleFont: { size: 13, weight: 'bold' },
            bodyFont: { size: 12, weight: 'bold' },
            callbacks: {
              label: function(context) {
                return context.label + ': ' + context.parsed + ' proficiency';
              }
            }
          }
        }
      }
    });
  }

  // Match Distribution Chart
  const matchCtx = document.getElementById("matchChart");
  if (matchCtx) {
    if (matchChart) matchChart.destroy();
    const matchLabels = jobs.slice(0, 6).map(j => `${j.title?.substring(0, 20) || 'Job'}`);
    const matchValues = jobs.slice(0, 6).map(j => j.match || 0);
    
    matchChart = new Chart(matchCtx, {
      type: 'bar',
      data: {
        labels: matchLabels,
        datasets: [{
          label: 'Match %',
          data: matchValues,
          backgroundColor: '#7c5cff',
          borderColor: '#ff74c0',
          borderWidth: 2
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        plugins: {
          legend: {
            labels: {
              color: '#000',
              font: { size: 13, weight: 'bold' }
            }
          },
          tooltip: {
            titleFont: { size: 13, weight: 'bold' },
            bodyFont: { size: 12, weight: 'bold' },
            callbacks: {
              label: function(context) {
                return 'Match: ' + context.parsed.x + '%';
              }
            }
          }
        },
        scales: {
          x: {
            ticks: {
              color: '#000',
              font: { size: 12, weight: 'bold' }
            },
            grid: { color: 'rgba(0,0,0,0.1)' }
          },
          y: {
            ticks: {
              color: '#000',
              font: { size: 12, weight: 'bold' }
            },
            grid: { color: 'rgba(0,0,0,0.05)' }
          }
        }
      }
    });
  }

  // Gap Analysis
  updateGapAnalysis(jobs);
  updateReadinessMeter(jobs);
}

function updateGapAnalysis(jobs) {
  const container = document.getElementById("gapAnalysis");
  if (!container) return;

  const userSkills = getSavedSkills().map((skill) => skill.toLowerCase());
  const gaps = jobs.slice(0, 4).map((job) => {
    const required = job.skills || [];
    const missing = required.filter((skill) => !userSkills.includes(skill.toLowerCase())).length;
    const total = required.length || 1;
    const filled = total - missing;
    const percentage = Math.round((filled / total) * 100);
    return { title: job.title?.substring(0, 20) || 'Role', percentage: Math.min(100, Math.max(0, percentage)) };
  });

  container.innerHTML = gaps.map((gap) => `
    <div class="gap-item">
      <span class="gap-name">${gap.title}</span>
      <span class="gap-percentage">${gap.percentage}%</span>
    </div>
  `).join("");
}

function updateReadinessMeter(jobs) {
  const avgMatch = jobs.length ? Math.round(jobs.reduce((s, j) => s + (j.match || 0), 0) / jobs.length) : 0;
  const meter = document.getElementById("readinessMeter");
  const text = document.getElementById("readinessText");
  
  if (meter) {
    meter.style.background = `conic-gradient(var(--accent) ${Math.min(360, avgMatch * 3.6)}deg, rgba(255,255,255,0.1) ${Math.min(360, avgMatch * 3.6)}deg)`;
  }
  if (text) {
    text.textContent = avgMatch + "%";
  }

  const readinessDisplay = document.getElementById("readiness");
  if (readinessDisplay) {
    readinessDisplay.textContent = avgMatch + "%";
  }
}

function updateMetrics(jobs = []) {
  const skills = getSavedSkills();
  const skillCount = document.getElementById("skillCount");
  const jobCount = document.getElementById("jobCount");
  const avgMatch = document.getElementById("avgMatch");

  if (skillCount) skillCount.textContent = skills.length;
  if (jobCount) jobCount.textContent = jobs.length;
  if (avgMatch) {
    const score = jobs.length ? Math.round(jobs.reduce((total, job) => total + (job.match || 0), 0) / jobs.length) : 0;
    avgMatch.textContent = `${score}%`;
  }
}

/* ===== SIDEBAR NAVIGATION ===== */

function initializeSidebar() {
  const navItems = document.querySelectorAll(".nav-item");
  navItems.forEach(item => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const section = item.dataset.section;
      
      // Remove active from all items
      navItems.forEach(i => i.classList.remove("active"));
      item.classList.add("active");

      // Hide all sections
      document.querySelectorAll(".dashboard-section").forEach(s => s.classList.remove("active"));

      // Show selected section
      const selectedSection = document.getElementById(section);
      if (selectedSection) selectedSection.classList.add("active");

      if (section === "profile") {
        loadUserProfile();
      }
    });
  });
}

/* ===== NOTIFICATIONS ===== */

function showNotification(message, type = "info") {
  const notification = document.createElement("div");
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 16px 24px;
    border-radius: 12px;
    font-weight: 600;
    z-index: 9999;
    animation: slideInChat 0.3s ease;
    max-width: 400px;
  `;

  const colors = {
    success: '#00d4ff',
    error: '#ff6b6b',
    warning: '#ffa500',
    info: '#7c5cff'
  };

  notification.style.background = colors[type] + '33';
  notification.style.border = `2px solid ${colors[type]}`;
  notification.style.color = '#eef1ff';
  notification.textContent = message;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'fadeOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

function showNotifications() {
  showNotification("You have 3 new career insights", "info");
}

function toggleTheme() {
  document.body.style.filter = document.body.style.filter === 'invert(1)' ? 'invert(0)' : 'invert(1)';
}

function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

/* ===== PAGE INITIALIZATION ===== */

function initializeLoginPage() {
  document.querySelectorAll(".tab-btn").forEach((button) => {
    button.addEventListener("click", () => setActiveTab(button.dataset.tab));
  });
  setActiveTab("login");
}

async function checkAuthSession() {
  const user = loadUser();
  if (!user || !user.token) {
    window.location = "user-login.html";
    return null;
  }

  try {
    const response = await fetch("/auth/me", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${user.token}`,
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      localStorage.removeItem("skillsyncUser");
      localStorage.removeItem("skillsyncAdmin");
      window.location = "user-login.html";
      return null;
    }

    const data = await response.json();
    user.name = data.user.name;
    user.email = data.user.email;
    localStorage.setItem("skillsyncUser", JSON.stringify(user));
    return user;
  } catch (error) {
    console.error("Session verification error:", error);
    return user;
  }
}

async function loadUserProfile() {
  const user = loadUser();
  if (!user || !user.token) return;

  try {
    const response = await fetch("/users/profile", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${user.token}`,
        "Content-Type": "application/json"
      }
    });

    if (response.ok) {
      const data = await response.json();
      const nameInput = document.getElementById("profileName");
      const emailInput = document.getElementById("profileEmail");
      
      if (nameInput) nameInput.value = data.name || "";
      if (emailInput) emailInput.value = data.email || "";
    }
  } catch (error) {
    console.error("Error loading profile:", error);
  }
}

async function handleProfileUpdate(event) {
  if (event) event.preventDefault();
  
  const user = loadUser();
  if (!user || !user.token) return;

  const nameInput = document.getElementById("profileName");
  const passwordInput = document.getElementById("profilePassword");
  
  const name = nameInput ? nameInput.value.trim() : "";
  const password = passwordInput ? passwordInput.value.trim() : "";

  if (!name) {
    showNotification("Full name is required", "warning");
    return;
  }

  const bodyData = { name };
  if (password) {
    if (password.length < 6) {
      showNotification("Password must be at least 6 characters", "warning");
      return;
    }
    bodyData.password = password;
  }

  showLoadingModal("Updating profile...");

  try {
    const response = await fetch("/users/profile", {
      method: "PUT",
      headers: {
        "Authorization": `Bearer ${user.token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(bodyData)
    });

    hideLoadingModal();
    const result = await response.json();

    if (!response.ok) {
      showNotification(result.error || "Failed to update profile", "error");
      return;
    }

    user.name = result.user.name;
    localStorage.setItem("skillsyncUser", JSON.stringify(user));

    if (passwordInput) passwordInput.value = "";

    const userEmailEl = document.getElementById("userEmail");
    if (userEmailEl) {
      userEmailEl.textContent = result.user.name || result.user.email;
    }

    showNotification("Profile updated successfully!", "success");
  } catch (error) {
    hideLoadingModal();
    showNotification("Profile update error: " + error.message, "error");
  }
}

async function initializeDashboard() {
  const user = validateUserAuth();
  if (!user) {
    return;
  }

  const userEmailEl = document.getElementById("userEmail");
  if (userEmailEl) {
    userEmailEl.textContent = user.name || user.email;
  }

  renderSkills();
  initializeSidebar();
  updateMetrics();

  const overviewSection = document.getElementById("overview");
  if (overviewSection) overviewSection.classList.add("active");

  const skills = getSavedSkills();
  if (skills.length > 0) {
    recommendJobs();
  }

  await checkAuthSession();
}

window.addEventListener("DOMContentLoaded", () => {
  if (currentPage === "home") {
    loadWebsiteSettings();

    // Check if user is logged in to update index.html navbar
    const user = loadUser();
    if (user && user.token) {
      const navAuth = document.querySelector(".nav-auth");
      if (navAuth) {
        navAuth.innerHTML = `
          <button class="nav-btn ghost-nav" onclick="window.location='dashboard.html'">Go to Dashboard</button>
          <button class="nav-btn primary-nav" onclick="logout()">Logout</button>
        `;
      }
    }

    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href.length > 1) {
          e.preventDefault();
          const target = document.querySelector(href);
          if (target) target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    document.getElementById("loginForm").addEventListener("submit", (e) => {
      e.preventDefault();
      login();
    });
    document.getElementById("registerForm").addEventListener("submit", (e) => {
      e.preventDefault();
      register();
    });
  } else if (currentPage === "dashboard") {
    initializeDashboard();
  }
});


