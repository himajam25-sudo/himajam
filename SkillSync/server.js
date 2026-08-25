const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const authRoutes = require("./routes/auth");
const adminAuthRoutes = require("./routes/admin-auth");
const adminRoutes = require("./routes/admin");
const jobRoutes = require("./routes/jobs");
const userRoutes = require("./routes/users");

const app = express();
app.use(express.json());
app.use(cors());

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400 && 'body' in err)) {
    return res.status(400).json({ error: 'Invalid JSON payload.' });
  }
  next(err);
});

app.use(express.static(path.join(__dirname, "public")));

app.use("/auth", authRoutes);
app.use("/auth", adminAuthRoutes);
app.use("/admin", adminRoutes);
app.use("/jobs", jobRoutes);
app.use("/users", userRoutes);

app.get("/api/settings", (req, res) => {
  const settingsPath = path.join(__dirname, "data", "settings.json");
  try {
    const rawData = fs.readFileSync(settingsPath, "utf8");
    const settings = JSON.parse(rawData || "{}");
    res.json({
      siteTitle: settings.siteTitle || "SkillSync",
      siteDescription: settings.siteDescription || "AI-powered skill analysis meets personalized career roadmaps.",
      siteContact: settings.siteContact || "support@skillsync.com"
    });
  } catch (error) {
    res.status(500).json({ error: "Unable to load website settings." });
  }
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 3000;
const fallbackPort = DEFAULT_PORT === 3000 ? 3001 : DEFAULT_PORT + 1;

const startServer = (port) => {
  const server = app.listen(port, () => console.log(`Server running on http://localhost:${port}`));

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      if (port === fallbackPort) {
        console.error(`Port ${port} is already in use. Please free the port or set PORT to a different value.`);
        process.exit(1);
      }
      console.warn(`Port ${port} is already in use. Trying fallback port ${fallbackPort}...`);
      startServer(fallbackPort);
    } else {
      throw error;
    }
  });
};

startServer(DEFAULT_PORT);
