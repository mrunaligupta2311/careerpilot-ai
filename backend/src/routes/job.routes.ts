import { Router, type IRouter } from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import {
  analyzeJob,
  getJobAnalyses,
  getJobCareerInsights,
  dismissJobCareerInsight,
  deleteJobAnalysisRecord,
  getJobAnalysisUsage
} from "../controllers/job.controller.js";

const router: IRouter = Router();

router.use(requireAuth);
router.post("/analyze", analyzeJob);
router.get("/history", getJobAnalyses);
router.get("/usage", getJobAnalysisUsage);
router.delete("/history/:id", deleteJobAnalysisRecord);
router.get("/insights", getJobCareerInsights);
router.post("/insights/dismiss", dismissJobCareerInsight);

export default router;
