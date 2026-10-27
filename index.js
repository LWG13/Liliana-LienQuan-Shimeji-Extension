const express = require("express");
const path = require("node:path");

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(express.json());

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "ui.html"));
});

app.get("/healthz", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(port, "0.0.0.0");
