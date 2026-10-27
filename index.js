const express = require("express");
const path = require("node:path");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "ui.html"));
});

app.get("/healthz", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(port);
