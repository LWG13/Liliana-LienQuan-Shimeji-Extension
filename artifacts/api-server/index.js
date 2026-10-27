import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT || 3000);
const uiFile = path.join(path.dirname(fileURLToPath(import.meta.url)), "ui.html");

if (!Number.isInteger(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${process.env.PORT}"`);
}

app.use(express.json());

app.get(["/api", "/api/"], (_req, res) => {
  res.sendFile(uiFile);
});

app.get("/api/healthz", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(port);
