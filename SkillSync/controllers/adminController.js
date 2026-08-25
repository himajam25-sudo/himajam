const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const usersFile = path.join(__dirname, '..', 'data', 'users.json');
const adminsFile = path.join(__dirname, '..', 'data', 'admins.json');
const jobsFile = path.join(__dirname, '..', 'data', 'jobs.json');
const skillsFile = path.join(__dirname, '..', 'data', 'skills.json');
const feedbackFile = path.join(__dirname, '..', 'data', 'feedback.json');
const notificationsFile = path.join(__dirname, '..', 'data', 'notifications.json');
const settingsFile = path.join(__dirname, '..', 'data', 'settings.json');

const readJSON = (file, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
};
const writeJSON = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');

exports.dashboard = (req, res) => {
  const users = readJSON(usersFile, []);
  const jobs = readJSON(jobsFile, []);
  const totalUsers = users.length;
  const activeUsers = totalUsers; // no activity tracking in dataset
  const inactiveUsers = 0;
  const totalCourses = new Set((jobs || []).flatMap(j => j.courses || [])).size;
  res.json({ totalUsers, activeUsers, inactiveUsers, totalCourses });
};

exports.getUsers = (req, res) => {
  const users = readJSON(usersFile, []);
  const safe = users.map(u => ({
    id: u.id || u.email,
    name: u.name || '',
    email: u.email || '',
    status: typeof u.status === 'string' ? u.status : (typeof u.active === 'boolean' ? (u.active ? 'Active' : 'Inactive') : 'Active')
  }));
  res.json(safe);
};

exports.getSkills = (req, res) => {
  const skills = readJSON(skillsFile, []);
  res.json(skills);
};

exports.createSkill = (req, res) => {
  const skills = readJSON(skillsFile, []);
  const { title, description, category, imageData } = req.body;
  if (!title || !description) return res.status(400).json({ error: 'Title and description required' });
  const id = String(Date.now());
  const entry = { id, title, description, category, image: imageData || '', active: true, createdAt: new Date().toISOString() };
  skills.unshift(entry);
  writeJSON(skillsFile, skills);
  res.json(entry);
};

exports.deleteSkill = (req, res) => {
  const id = req.params.id;
  let skills = readJSON(skillsFile, []);
  const before = skills.length;
  skills = skills.filter(s => s.id !== id);
  if (skills.length === before) return res.status(404).json({ error: 'Skill not found' });
  writeJSON(skillsFile, skills);
  res.json({ message: 'Deleted' });
};

exports.getFeedback = (req, res) => {
  const feedback = readJSON(feedbackFile, []);
  res.json(feedback);
};

exports.deleteFeedback = (req, res) => {
  const id = req.params.id;
  let items = readJSON(feedbackFile, []);
  const before = items.length;
  items = items.filter(f => f.id !== id);
  if (items.length === before) return res.status(404).json({ error: 'Feedback not found' });
  writeJSON(feedbackFile, items);
  res.json({ message: 'Deleted' });
};

exports.reviewFeedback = (req, res) => {
  const id = req.params.id;
  const items = readJSON(feedbackFile, []);
  const item = items.find(f => f.id === id);
  if (!item) return res.status(404).json({ error: 'Feedback not found' });
  item.reviewed = true;
  writeJSON(feedbackFile, items);
  res.json({ message: 'Reviewed' });
};

exports.getNotifications = (req, res) => {
  const items = readJSON(notificationsFile, []);
  res.json(items);
};

exports.createNotification = (req, res) => {
  const items = readJSON(notificationsFile, []);
  const { title, message } = req.body;
  if (!title || !message) return res.status(400).json({ error: 'Title and message required' });
  const item = { id: String(Date.now()), title, message, createdAt: new Date().toISOString() };
  items.unshift(item);
  writeJSON(notificationsFile, items);
  res.json(item);
};

exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Both passwords required' });
  const admins = readJSON(adminsFile, []);
  const admin = admins.find(a => a.email === req.admin.email || a.id === req.admin.id);
  if (!admin) return res.status(404).json({ error: 'Admin not found' });
  const valid = await bcrypt.compare(currentPassword, admin.passwordHash || '');
  if (!valid) return res.status(401).json({ error: 'Current password incorrect' });
  admin.passwordHash = await bcrypt.hash(newPassword, 10);
  writeJSON(adminsFile, admins);
  res.json({ message: 'Password changed' });
};

exports.getReports = (req, res) => {
  const users = readJSON(usersFile, []);
  const jobs = readJSON(jobsFile, []);
  const totalUsers = users.length;
  const activeUsers = totalUsers;
  const inactiveUsers = 0;
  const totalCourses = new Set((jobs || []).flatMap(j => j.courses || [])).size;
  res.json({ totalUsers, activeUsers, inactiveUsers, totalCourses });
};
