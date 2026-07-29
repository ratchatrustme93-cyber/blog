require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const https = require("https");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/posts", require("./routes/posts"));
app.use("/api/comments", require("./routes/comments"));
app.use("/api/upload", require("./routes/upload"));

// SPA fallback for admin routes
app.get("/admin/*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin", "index.html"));
});

const PORT = process.env.PORT || 3000;
const certPath = path.join(__dirname, "certs", "cert.pem");
const keyPath = path.join(__dirname, "certs", "key.pem");

if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
  const credentials = {
    cert: fs.readFileSync(certPath),
    key: fs.readFileSync(keyPath),
  };
  https
    .createServer(credentials, app)
    .listen(PORT, () => console.log(`Blog running at https://localhost:${PORT}`));
} else {
  app.listen(PORT, () => console.log(`Blog running at http://localhost:${PORT}`));
}
