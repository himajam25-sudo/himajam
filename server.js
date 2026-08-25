const path = require('path');

// Wrapper to start the actual server located in the SkillSync subfolder.
// This lets the user run `node server.js` from the workspace root.
const target = path.join(__dirname, 'SkillSync', 'server.js');
try {
  require(target);
} catch (err) {
  console.error(`Failed to start server from ${target}:`, err);
  process.exit(1);
}
