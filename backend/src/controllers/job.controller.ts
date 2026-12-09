import type { Request, Response } from "express";
import {
  analyzeJobMatch,
  listJobAnalyses,
  getCareerInsights,
  dismissCareerInsight,
  deleteJobAnalysis,
  getDailyAnalysisUsage
} from "../services/jobs/job-analysis.service.js";

export async function analyzeJob(req: Request, res: Response) {
  try {
    const result = await analyzeJobMatch(res.locals.userId, req.body || {});
    return res.status(201).json({
      success: true,
      message: "Job matching analysis completed.",
      analysis: result
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Analysis failed.";

    if (message === "DAILY_LIMIT_REACHED") {
      return res.status(429).json({
        success: false,
        code: "DAILY_LIMIT_REACHED",
        message: "Daily limit reached. Free plan allows 2 job analyses per day."
      });
    }

    const status =
      message === "Resume not found." || message === "User not found." ? 404 : 400;

    return res.status(status).json({
      success: false,
      message
    });
  }
}

export async function getJobAnalyses(req: Request, res: Response) {
  try {
    const resumeId = typeof req.query.resumeId === "string"
      ? req.query.resumeId
      : undefined;

    const analyses = await listJobAnalyses(res.locals.userId, resumeId);

    return res.json({ success: true, analyses });
  } catch (error) {
    console.error("[JOB HISTORY ERROR]", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve job analysis history."
    });
  }
}


export async function getJobCareerInsights(req: Request, res: Response) {
  try {
    const insights = await getCareerInsights(res.locals.userId);
    return res.json({ success: true, insights });
  } catch (error) {
    console.error("[CAREER INSIGHTS ERROR]", error);
    return res.status(500).json({
      success: false,
      message: "Unable to generate career insights."
    });
  }
}

export async function dismissJobCareerInsight(req: Request, res: Response) {
  try {
    const { itemType, itemValue } = req.body || {};

    if (
      !["SKILL", "RECOMMENDATION"].includes(itemType) ||
      typeof itemValue !== "string" ||
      !itemValue.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid insight dismissal request."
      });
    }

    await dismissCareerInsight(res.locals.userId, itemType, itemValue);

    return res.json({ success: true, message: "Insight dismissed." });
  } catch (error) {
    console.error("[INSIGHT DISMISS ERROR]", error);
    return res.status(500).json({
      success: false,
      message: "Unable to dismiss insight."
    });
  }
}


export async function deleteJobAnalysisRecord(req: Request, res: Response) {
  try {
    const analysisId = req.params.id;

    if (typeof analysisId !== "string" || !analysisId.trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid analysis ID."
      });
    }

    await deleteJobAnalysis(res.locals.userId, analysisId);

    return res.json({
      success: true,
      message: "Job analysis deleted successfully."
    });
  } catch (error) {
    if (error instanceof Error && error.message === "ANALYSIS_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Job analysis not found."
      });
    }

    console.error("[JOB DELETE ERROR]", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete job analysis."
    });
  }
}


export async function getJobAnalysisUsage(req: Request, res: Response) {
  try {
    const usage = await getDailyAnalysisUsage(res.locals.userId);
    return res.json({ success: true, usage });
  } catch (error) {
    console.error("[JOB USAGE ERROR]", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve analysis usage."
    });
  }
}
