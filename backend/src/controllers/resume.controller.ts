import type { Request, Response } from "express";
import { tailorResume, listTailoredResumes, getResumeSource, approveTailoredResume } from "../services/resume/tailoring.service.js";
import {
  saveResume,
  analyzeResume,
  listResumes,
  deleteResume,
  getResumeFile,
} from "../services/resume/resume.service.js";

function userId(res: Response) {
  return res.locals.userId as string;
}

function errorResponse(res: Response, error: unknown) {
  const message = error instanceof Error ? error.message : "Request failed";
  const status = message === "Resume not found." ? 404 : 400;
  return res.status(status).json({ success: false, message });
}

export async function uploadResume(req: Request, res: Response) {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please select a PDF or DOCX resume.",
    });
  }

  try {
    const resume = await saveResume(userId(res), req.file);
    return res.status(201).json({
      success: true,
      message: "Resume uploaded and text extracted successfully.",
      resume,
    });
  } catch (error) {
    return errorResponse(res, error);
  }
}

export async function getResumes(_req: Request, res: Response) {
  try {
    const resumes = await listResumes(userId(res));
    return res.json({ success: true, resumes });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve resumes.",
    });
  }
}

export async function runResumeAnalysis(req: Request, res: Response) {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const analysis = await analyzeResume(userId(res), id);
    return res.json({
      success: true,
      message: "Resume analysis completed.",
      analysis,
    });
  } catch (error) {
    return errorResponse(res, error);
  }
}

export async function removeResume(req: Request, res: Response) {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    await deleteResume(userId(res), id);
    return res.json({ success: true, message: "Resume deleted." });
  } catch (error) {
    return errorResponse(res, error);
  }
}


export async function createTailoredResume(req: Request, res: Response) {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const jobId = typeof req.body?.jobId === "string" ? req.body.jobId : "";

    const result = await tailorResume(userId(res), id, jobId);

    return res.status(201).json({
      success: true,
      message: "AI-tailored resume generated and saved.",
      tailoredResume: result
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Tailoring failed.";
    const status = message === "Resume not found." || message === "Job not found."
      ? 404
      : message.includes("unavailable") || message.includes("API key")
        ? 503
        : 400;

    return res.status(status).json({
      success: false,
      message
    });
  }
}

export async function getTailoredResumes(req: Request, res: Response) {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const versions = await listTailoredResumes(userId(res), id);

    return res.json({
      success: true,
      versions
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to retrieve tailored resumes.";

    return res.status(message === "Resume not found." ? 404 : 400).json({
      success: false,
      message
    });
  }
}


export async function getResumeSourceText(req: Request, res: Response) {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const resume = await getResumeSource(userId(res), id);
    return res.json({ success: true, resume });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to retrieve resume.";
    return res.status(message === "Resume not found." ? 404 : 400).json({
      success: false,
      message
    });
  }
}

export async function approveResumeVersion(req: Request, res: Response) {
  try {
    const resumeId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const tailoredId = Array.isArray(req.params.tailoredId)
      ? req.params.tailoredId[0]
      : req.params.tailoredId;

    const result = await approveTailoredResume(
      userId(res),
      resumeId,
      tailoredId
    );

    return res.json({
      success: true,
      message: "Tailored resume approved.",
      tailoredResume: result
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Approval failed.";
    return res.status(message === "Tailored resume not found." ? 404 : 400).json({
      success: false,
      message
    });
  }
}


export async function previewResumeFile(req: Request, res: Response) {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const resume = await getResumeFile(userId(res), id);

    res.setHeader("Content-Type", resume.fileType);
    res.setHeader("Content-Disposition", `inline; filename="${resume.fileName.replace(/["\\\\]/g, "")}"`);
    return res.sendFile(resume.filePath);
  } catch (error) {
    return errorResponse(res, error);
  }
}
