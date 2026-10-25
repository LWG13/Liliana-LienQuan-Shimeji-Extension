import { Router } from "express";
import healthRouter from "./health.js";

const router = Router();

router.get("/", (_req, res) => {
  res.json({ message: "Express server is running" });
});

router.use(healthRouter);

export default router;
