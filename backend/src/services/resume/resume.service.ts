import fs from "node:fs/promises";
import path from "node:path";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import { GoogleGenAI } from "@google/genai";
import { prisma } from "../../config/database.js";

const uploadDir = path.resolve(
  process.env.UPLOAD_DIR || "uploads",
  "resumes"
);

export async function extractResumeText(filePath: string, fileType: string) {
  const buffer = await fs.readFile(filePath);

  if (fileType === "application/pdf") {
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return result.text.trim();
    } finally {
      await parser.destroy();
    }
  }

  if (
    fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value.trim();
  }

  throw new Error("Only PDF and DOCX documents are supported.");
}

export async function saveResume(
  userId: string,
  file: Express.Multer.File
) {
  await fs.mkdir(uploadDir, { recursive: true });

  const extension = path.extname(file.originalname).toLowerCase();
  const allowed = [".pdf", ".docx"];

  if (!allowed.includes(extension)) {
    throw new Error("Only PDF and DOCX files are supported.");
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Resume must be 10 MB or smaller.");
  }

  const fileName = `${Date.now()}-${crypto.randomUUID()}${extension}`;
  const filePath = path.join(uploadDir, fileName);

  await fs.writeFile(filePath, file.buffer);

  try {
    const extractedText = await extractResumeText(filePath, file.mimetype);

    if (extractedText.length < 50) {
      throw new Error("Could not extract enough text. Please upload a text-based resume.");
    }

    return await prisma.resume.create({
      data: {
        userId,
        fileName: file.originalname,
        filePath,
        fileType: file.mimetype,
        fileSize: file.size,
        extractedText,
      },
      select: {
        id: true,
        fileName: true,
        fileType: true,
        fileSize: true,
        createdAt: true,
      },
    });
  } catch (error) {
    await fs.unlink(filePath).catch(() => {});
    throw error;
  }
}

function fallbackAnalysis(text: string) {
  const sections = [
    "experience", "education", "skills", "projects", "summary"
  ];

  const lower = text.toLowerCase();
  const sectionScores = Object.fromEntries(
    sections.map(section => [
      section,
      lower.includes(section) ? 80 : 25
    ])
  );

  const skills = [
    "javascript", "typescript", "react", "next.js", "node.js",
    "express", "python", "java", "sql", "postgresql", "mongodb",
    "html", "css", "tailwind", "git", "docker", "aws", "figma"
  ].filter(skill => lower.includes(skill));

  const strengths = [];
  if (lower.includes("experience")) strengths.push("Professional experience section detected.");
  if (lower.includes("projects")) strengths.push("Projects section detected.");
  if (skills.length) strengths.push("Technical skills identified in the resume.");

  const weaknesses = [];
  if (!lower.includes("summary")) weaknesses.push("Consider adding a professional summary.");
  if (!lower.includes("projects")) weaknesses.push("Add relevant projects with clear descriptions.");
  if (!lower.includes("education")) weaknesses.push("Education details were not clearly identified.");

  return {
    overallScore: Math.round(
      Object.values(sectionScores).reduce((a, b) => a + b, 0) /
      sections.length
    ),
    sectionScores,
    extractedSkills: skills,
    strengths,
    weaknesses,
    suggestions: [
      "Use measurable outcomes where supported by your actual experience.",
      "Prioritize skills relevant to your target roles.",
      "Keep experience descriptions clear and concise."
    ]
  };
}

export async function analyzeResume(userId: string, resumeId: string) {
  const resume = await prisma.resume.findFirst({
    where: { id: resumeId, userId }
  });

  if (!resume) throw new Error("Resume not found.");

  const fallback = fallbackAnalysis(resume.extractedText);
  let analysis = fallback;

  if (process.env.GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: `
Analyze this resume using only facts explicitly present in it.
Never invent skills, experience, education, projects, or achievements.
Return ONLY valid JSON with this structure:
{
 "overallScore": number from 0 to 100,
 "sectionScores": {"structure": number, "experience": number, "skills": number, "education": number, "projects": number},
 "extractedSkills": ["skills explicitly found"],
 "strengths": ["evidence-based strengths"],
 "weaknesses": ["genuine gaps"],
 "suggestions": ["specific improvements"]
}
Resume:
${resume.extractedText.slice(0, 25000)}
`
      });

      const raw = response.text?.trim() || "";
      const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
      const parsed = JSON.parse(cleaned);

      if (
        Number.isFinite(parsed.overallScore) &&
        Array.isArray(parsed.extractedSkills) &&
        Array.isArray(parsed.strengths) &&
        Array.isArray(parsed.weaknesses) &&
        Array.isArray(parsed.suggestions)
      ) {
        analysis = {
          ...fallback,
          ...parsed,
          overallScore: Math.max(0, Math.min(100, Math.round(parsed.overallScore))),
        };
      }
    } catch (error) {
      console.error("Gemini resume analysis unavailable; using fallback:", error);
    }
  }

  const saved = await prisma.resumeAnalysis.create({
    data: {
      resumeId,
      overallScore: analysis.overallScore,
      sectionScores: analysis.sectionScores as any,
      extractedSkills: analysis.extractedSkills as any,
      strengths: analysis.strengths as any,
      weaknesses: analysis.weaknesses as any,
      suggestions: analysis.suggestions as any,
    }
  });

  return saved;
}

export async function listResumes(userId: string) {
  return prisma.resume.findMany({
    where: { userId },
    select: {
      id: true,
      fileName: true,
      fileType: true,
      fileSize: true,
      createdAt: true,
      analyses: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function deleteResume(userId: string, resumeId: string) {
  const resume = await prisma.resume.findFirst({
    where: { id: resumeId, userId }
  });

  if (!resume) throw new Error("Resume not found.");

  await prisma.resume.delete({ where: { id: resumeId } });
  await fs.unlink(resume.filePath).catch(() => {});

  return { success: true };
}


export async function getResumeFile(userId: string, resumeId: string) {
  const resume = await prisma.resume.findFirst({
    where: { id: resumeId, userId },
    select: {
      filePath: true,
      fileName: true,
      fileType: true
    }
  });

  if (!resume) throw new Error("Resume not found.");
  return resume;
}
