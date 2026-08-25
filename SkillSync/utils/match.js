exports.normalizeSkills = (skills) => {
  if (!Array.isArray(skills)) {
    return [];
  }

  return skills
    .map((skill) => String(skill || "").trim())
    .filter((skill) => skill.length > 0)
    .map((skill) => skill.toLowerCase())
    .map((skill) => skill.replace(/\s+/g, " "))
    .map((skill) => skill.split(" ").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" "))
    .filter((skill, index, arr) => arr.indexOf(skill) === index);
};

exports.missingSkills = (required = [], current = []) => {
  const normalized = current.map((skill) => String(skill || "").toLowerCase());
  return required.filter((skill) => !normalized.includes(skill.toLowerCase()));
};
