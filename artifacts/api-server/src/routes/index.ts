import { Router, type IRouter } from "express";
import healthRouter from "./health";

const router: IRouter = Router();

router.get("/", (_req, res) => {
  res.json({ message: "Express server is running" });
});

router.use(healthRouter);

export default router;
