const fs = require("fs");
const path = require("path");

const IT_TEMPLATES = [
  { title: "Data Scientist", skills: ["Python", "Statistics", "Machine Learning", "SQL", "Data Visualization"], courses: ["Data Science Bootcamp", "Applied Machine Learning", "SQL for Data Analysis"], focus: "data science" },
  { title: "Web Developer", skills: ["HTML", "CSS", "JavaScript", "Responsive Design", "Git"], courses: ["Modern Web Development", "React Essentials", "CSS Animations"], focus: "web development" },
  { title: "Mobile App Developer", skills: ["Java", "Kotlin", "Swift", "React Native", "UX Design"], courses: ["Mobile App Fundamentals", "React Native: Build Apps", "App Deployment"], focus: "mobile applications" },
  { title: "DevOps Engineer", skills: ["CI/CD", "Docker", "Kubernetes", "Linux", "Cloud Infrastructure"], courses: ["DevOps Foundations", "Docker & Kubernetes", "AWS Certified DevOps"], focus: "DevOps" },
  { title: "Cybersecurity Analyst", skills: ["Network Security", "Risk Assessment", "Penetration Testing", "SIEM", "Python"], courses: ["Cybersecurity Essentials", "Ethical Hacking", "Threat Intelligence"], focus: "security" },
  { title: "Cloud Architect", skills: ["AWS", "Azure", "Cloud Design", "Networking", "Infrastructure"], courses: ["Cloud Architecture", "AWS Solutions Architect", "Azure Administrator"], focus: "cloud computing" },
  { title: "AI Engineer", skills: ["Python", "TensorFlow", "Machine Learning", "NLP", "Deep Learning"], courses: ["AI Engineering", "Natural Language Processing", "Deep Learning Specialization"], focus: "AI" },
  { title: "UX Designer", skills: ["User Research", "Wireframing", "Figma", "Interaction Design", "Usability Testing"], courses: ["UX Design Principles", "UI/UX with Figma", "Design Thinking"], focus: "user experience" },
  { title: "Software Engineer", skills: ["Java", "C#", "Algorithms", "Data Structures", "System Design"], courses: ["Software Engineering Foundations", "Algorithms & Data Structures", "System Architecture"], focus: "software engineering" },
  { title: "QA Tester", skills: ["Test Automation", "Selenium", "Manual Testing", "Bug Tracking", "Performance Testing"], courses: ["QA Testing Essentials", "Automated Testing with Selenium", "Test Planning"], focus: "quality assurance" },
  { title: "Database Administrator", skills: ["SQL", "Database Design", "Performance Tuning", "Backup & Recovery", "NoSQL"], courses: ["Database Administration", "Advanced SQL", "NoSQL Basics"], focus: "database management" },
  { title: "Network Engineer", skills: ["Routing", "Switching", "Firewalls", "TCP/IP", "Network Monitoring"], courses: ["Network Engineering", "CCNA Prep", "Network Monitoring Tools"], focus: "network infrastructure" },
  { title: "Full Stack Developer", skills: ["JavaScript", "Node.js", "React", "Backend APIs", "Databases"], courses: ["Full Stack Bootcamp", "Node.js API Development", "React Projects"], focus: "full stack development" },
  { title: "Frontend Developer", skills: ["HTML", "CSS", "JavaScript", "React", "Responsive Design"], courses: ["Frontend Development", "Modern JavaScript", "React UI Build"], focus: "frontend" },
  { title: "Backend Developer", skills: ["Node.js", "Express", "Databases", "APIs", "Authentication"], courses: ["Backend Development", "REST API Design", "Node.js Mastery"], focus: "backend" },
  { title: "BI Analyst", skills: ["Power BI", "Tableau", "Data Modeling", "SQL", "Business Analytics"], courses: ["Business Intelligence", "Tableau Fundamentals", "Power BI for Analysts"], focus: "business intelligence" },
  { title: "Data Engineer", skills: ["ETL", "Python", "SQL", "Spark", "Cloud Data"], courses: ["Data Engineering", "ETL Pipelines", "Apache Spark"], focus: "data engineering" },
  { title: "Product Manager", skills: ["Roadmapping", "Stakeholder Management", "Market Research", "Agile", "User Stories"], courses: ["Product Management", "Agile Product Owner", "Market Strategy"], focus: "product management" },
  { title: "Technical Support Specialist", skills: ["Troubleshooting", "Customer Service", "Help Desk", "Windows", "Networking"], courses: ["IT Support Foundations", "Customer Service Excellence", "Troubleshooting Skills"], focus: "technical support" },
  { title: "Game Developer", skills: ["Unity", "C#", "Game Design", "3D Modeling", "Animation"], courses: ["Game Development", "Unity Game Build", "3D Animation"], focus: "game development" },
  { title: "Blockchain Developer", skills: ["Solidity", "Smart Contracts", "Ethereum", "Web3", "Cryptography"], courses: ["Blockchain Development", "Smart Contracts with Solidity", "Web3 Integration"], focus: "blockchain" },
  { title: "IT Project Manager", skills: ["Project Planning", "Agile", "Risk Management", "Budgeting", "Communication"], courses: ["Project Management", "Agile Certification", "Leadership Skills"], focus: "project delivery" },
  { title: "Systems Analyst", skills: ["Requirements Gathering", "UML", "Process Design", "SQL", "System Integration"], courses: ["Systems Analysis", "Business Process Modeling", "Integration Solutions"], focus: "systems analysis" },
  { title: "CRM Developer", skills: ["CRM Platforms", "Customer Data", "Automation", "Sales Workflows", "APIs"], courses: ["CRM Implementation", "Salesforce Basics", "Automation Strategies"], focus: "CRM" },
  { title: "SEO Specialist", skills: ["SEO", "Content Strategy", "Analytics", "Keyword Research", "Link Building"], courses: ["SEO Mastery", "Content Marketing", "Analytics for SEO"], focus: "search optimization" }
];

const NON_IT_TEMPLATES = [
  { title: "Marketing Manager", skills: ["Brand Strategy", "Campaign Planning", "Analytics", "Content Marketing", "SEO"], courses: ["Marketing Management", "Digital Marketing", "Brand Storytelling"], focus: "marketing" },
  { title: "Sales Executive", skills: ["Lead Generation", "Negotiation", "CRM", "Customer Relationships", "Closing Deals"], courses: ["Sales Fundamentals", "Negotiation Skills", "CRM for Sales"], focus: "sales" },
  { title: "HR Specialist", skills: ["Recruitment", "Employee Relations", "Payroll", "Onboarding", "Performance Management"], courses: ["Human Resources", "Talent Acquisition", "Workplace Culture"], focus: "human resources" },
  { title: "Customer Success Manager", skills: ["Customer Onboarding", "Retention", "Communication", "Product Knowledge", "Relationship Building"], courses: ["Customer Success", "Client Retention", "Communication Excellence"], focus: "customer success" },
  { title: "Event Coordinator", skills: ["Event Planning", "Vendor Management", "Logistics", "Budgeting", "Scheduling"], courses: ["Event Management", "Logistics Planning", "Event Marketing"], focus: "events" },
  { title: "Graphic Designer", skills: ["Adobe Photoshop", "Illustrator", "Brand Design", "Typography", "Visual Storytelling"], courses: ["Graphic Design", "Adobe Creative Cloud", "Brand Identity"], focus: "design" },
  { title: "Content Writer", skills: ["Copywriting", "SEO Writing", "Editing", "Content Strategy", "Storytelling"], courses: ["Content Writing", "SEO Copywriting", "Creative Writing"], focus: "writing" },
  { title: "Operations Manager", skills: ["Process Improvement", "Inventory", "Team Leadership", "Budget Management", "Quality Control"], courses: ["Operations Management", "Process Optimization", "Leadership Essentials"], focus: "operations" },
  { title: "Business Analyst", skills: ["Data Analysis", "Process Mapping", "Requirements", "Stakeholder Communication", "Reporting"], courses: ["Business Analysis", "Process Mapping", "Data-driven Decision Making"], focus: "business analysis" },
  { title: "Financial Analyst", skills: ["Financial Modeling", "Budgeting", "Forecasting", "Excel", "Reporting"], courses: ["Financial Analysis", "Excel for Finance", "Budget Planning"], focus: "finance" },
  { title: "Accountant", skills: ["Bookkeeping", "Tax Preparation", "Financial Statements", "Compliance", "Excel"], courses: ["Accounting Fundamentals", "Taxation Basics", "Financial Reporting"], focus: "accounting" },
  { title: "Recruiter", skills: ["Sourcing", "Interviewing", "Candidate Screening", "Employer Branding", "Onboarding"], courses: ["Recruitment Strategies", "Interview Techniques", "Employer Branding"], focus: "recruitment" },
  { title: "Project Coordinator", skills: ["Scheduling", "Communication", "Resource Coordination", "Documentation", "Stakeholder Support"], courses: ["Project Coordination", "Scheduling Tools", "Team Communication"], focus: "project coordination" },
  { title: "Healthcare Administrator", skills: ["Healthcare Operations", "Compliance", "Patient Records", "Staff Scheduling", "Quality Assurance"], courses: ["Healthcare Management", "Medical Administration", "Compliance Training"], focus: "healthcare" },
  { title: "Logistics Specialist", skills: ["Supply Chain", "Shipping", "Inventory", "Routing", "Vendor Coordination"], courses: ["Logistics Management", "Supply Chain Fundamentals", "Inventory Control"], focus: "logistics" },
  { title: "Public Relations Officer", skills: ["Media Relations", "Press Releases", "Communication", "Event Planning", "Brand Reputation"], courses: ["Public Relations", "Media Strategy", "Crisis Communications"], focus: "public relations" },
  { title: "Social Media Manager", skills: ["Social Media Strategy", "Content Planning", "Analytics", "Community Engagement", "Advertising"], courses: ["Social Media Marketing", "Content Calendars", "Analytics & Reporting"], focus: "social media" },
  { title: "Supply Chain Analyst", skills: ["Demand Planning", "Inventory Analysis", "Logistics", "Supplier Relationships", "Forecasting"], courses: ["Supply Chain Analytics", "Inventory Management", "Demand Forecasting"], focus: "supply chain" },
  { title: "Retail Manager", skills: ["Customer Experience", "Sales Performance", "Inventory", "Team Coaching", "Merchandising"], courses: ["Retail Management", "Customer Experience", "Visual Merchandising"], focus: "retail" },
  { title: "Legal Assistant", skills: ["Document Preparation", "Research", "Case Management", "Legal Compliance", "Communication"], courses: ["Legal Support", "Professional Writing", "Compliance Basics"], focus: "legal support" },
  { title: "Education Coordinator", skills: ["Curriculum Planning", "Training Delivery", "Instructional Design", "Assessment", "Communication"], courses: ["Education Management", "Curriculum Development", "Training Delivery"], focus: "education" },
  { title: "Restaurant Manager", skills: ["Food Service", "Team Leadership", "Inventory Control", "Guest Experience", "Scheduling"], courses: ["Restaurant Management", "Service Excellence", "Team Leadership"], focus: "hospitality" },
  { title: "Travel Consultant", skills: ["Travel Planning", "Customer Service", "Booking Systems", "Destination Knowledge", "Itinerary Design"], courses: ["Travel Planning", "Hospitality Service", "Tourism Management"], focus: "travel" },
  { title: "Real Estate Agent", skills: ["Property Sales", "Negotiation", "Client Relationships", "Market Research", "Contract Management"], courses: ["Real Estate Sales", "Negotiation Skills", "Market Analysis"], focus: "real estate" },
  { title: "Personal Trainer", skills: ["Fitness Coaching", "Exercise Programming", "Nutrition Basics", "Client Motivation", "Injury Prevention"], courses: ["Fitness Training", "Nutrition Essentials", "Coaching Techniques"], focus: "fitness" }
];

const LEVELS = ["Associate", "Junior", "Mid", "Senior", "Lead", "Principal"];

const outputPath = path.join(__dirname, "data", "jobs300.json");
const samplePath = path.join(__dirname, "data", "jobs.json");

const buildRoadmap = (base) => [
  `Beginner: Learn the fundamentals of ${base.focus} and build a strong skill foundation.`,
  `Intermediate: Practice core tools and start working on real projects related to ${base.focus}.`,
  `Advanced: Master workflows and certifications that make you stand out as a ${base.title}.`,
  `Expert: Lead initiatives, mentor peers, and build a portfolio of senior ${base.focus} solutions.`
];

const buildJobs = (templates, category) => {
  const jobs = [];
  let id = category === "IT" ? 1 : templates.length * LEVELS.length + 1;

  templates.forEach((template) => {
    LEVELS.forEach((level) => {
      const title = `${level} ${template.title}`;
      const skills = Array.from(new Set([...template.skills, "Communication", "Teamwork", "Problem Solving"]));
      jobs.push({
        id: id++,
        title,
        category,
        description: `A ${title} focused on ${template.focus} using strong technical and collaboration skills.`,
        skills,
        courses: template.courses,
        roadmap: buildRoadmap(template)
      });
    });
  });

  return jobs;
};

const jobs = [...buildJobs(IT_TEMPLATES, "IT"), ...buildJobs(NON_IT_TEMPLATES, "Non-IT")];

fs.writeFileSync(outputPath, JSON.stringify(jobs, null, 2), "utf8");
fs.writeFileSync(samplePath, JSON.stringify(jobs.slice(0, 50), null, 2), "utf8");
console.log(`Generated ${jobs.length} jobs and saved sample job file.`);
