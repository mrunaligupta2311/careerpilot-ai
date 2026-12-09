import { GoogleGenAI } from "@google/genai";
import { prisma } from "../../config/database.js";

function parseJson(raw: string) {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  return JSON.parse(cleaned);
}

export async function tailorResume(
  userId: string,
  resumeId: string,
  jobId: string
) {
  if (!resumeId || !jobId) {
    throw new Error("Resume and job selection are required.");
  }

  if (!process.env.GEMINI_API_KEY) {
    throw new Error("AI tailoring is currently unavailable. Gemini API key is not configured.");
  }

  const [resume, job, analysis] = await Promise.all([
    prisma.resume.findFirst({
      where: { id: resumeId, userId },
      select: {
        id: true,
        fileName: true,
        extractedText: true
      }
    }),
    prisma.job.findFirst({
      where: { id: jobId, userId },
      select: {
        id: true,
        title: true,
        company: true,
        description: true
      }
    }),
    prisma.jobMatch.findFirst({
      where: {
        resumeId,
        jobId,
        job: { userId }
      },
      select: { id: true }
    })
  ]);

  if (!resume) throw new Error("Resume not found.");
  if (!job) throw new Error("Job not found.");
  if (!analysis) {
    throw new Error("Analyze this job with the selected resume before tailoring.");
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
  });

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: `
You are an expert resume editor.

Create a job-targeted version of the candidate's existing resume.

STRICT FACTUAL RULES:
1. Use ONLY facts explicitly present in the original resume.
2. Never invent skills, tools, technologies, qualifications, dates,
   employers, job titles, projects, responsibilities, metrics or achievements.
3. Never convert a missing job requirement into a claimed candidate skill.
4. Do not invent numerical impact or measurable results.
5. Preserve the candidate's actual experience and education.
6. You may improve grammar, clarity, structure and wording.
7. Reorder existing skills and relevant experience to improve job relevance.
8. Include keywords from the job description ONLY when supported by the resume.
9. Do not remove important factual information just to shorten the resume.
10. If information is unavailable, leave it out rather than guessing.

Return ONLY valid JSON in this exact structure:
{
  "resume": {
    "fullName": "Name if explicitly available, otherwise empty string",
    "contact": ["Only contact details found in original resume"],
    "headline": "Evidence-based professional headline",
    "summary": "Rewritten professional summary",
    "skills": ["Only explicitly documented skills"],
    "experience": [
      {
        "role": "Original role",
        "company": "Original company",
        "duration": "Original duration",
        "bullets": ["Improved factual responsibility or achievement"]
      }
    ],
    "projects": [
      {
        "name": "Original project name",
        "bullets": ["Improved factual project details"]
      }
    ],
    "education": [
      {
        "qualification": "Original qualification",
        "institution": "Original institution",
        "year": "Original year if available",
        "details": ["Only documented details"]
      }
    ],
    "certifications": ["Only certifications found in original resume"],
    "additionalSections": [
      {
        "heading": "Original section heading",
        "items": ["Original factual information"]
      }
    ]
  },
  "changeLog": [
    "Specific description of an actual wording or structure improvement"
  ],
  "integrityNotes": [
    "Important limitations or information intentionally not added"
  ]
}

JOB TITLE:
${job.title}

COMPANY:
${job.company || "Not specified"}

JOB DESCRIPTION:
${job.description.slice(0, 16000)}

ORIGINAL RESUME:
${resume.extractedText.slice(0, 24000)}
`
  });

  const raw = response.text?.trim() || "";
  if (!raw) throw new Error("AI returned an empty response. Please try again.");

  const parsed = parseJson(raw);
  const content = parsed.resume;

  if (
    !content ||
    typeof content !== "object" ||
    typeof content.summary !== "string" ||
    !Array.isArray(content.skills) ||
    !Array.isArray(content.experience) ||
    !Array.isArray(content.projects) ||
    !Array.isArray(content.education)
  ) {
    throw new Error("AI returned an invalid resume structure. Please try again.");
  }

  const changeLog = Array.isArray(parsed.changeLog)
    ? parsed.changeLog.filter((item: unknown) => typeof item === "string")
    : [];

  const integrityNotes = Array.isArray(parsed.integrityNotes)
    ? parsed.integrityNotes.filter((item: unknown) => typeof item === "string")
    : [];

  const saved = await prisma.tailoredResume.create({
    data: {
      resumeId,
      jobId,
      content: content as any,
      changeLog: {
        changes: changeLog,
        integrityNotes
      } as any
    }
  });

  return {
    id: saved.id,
    resumeId,
    jobId,
    approved: saved.approved,
    content,
    changeLog,
    integrityNotes,
    createdAt: saved.createdAt
  };
}

export async function listTailoredResumes(
  userId: string,
  resumeId: string
) {
  const resume = await prisma.resume.findFirst({
    where: { id: resumeId, userId },
    select: { id: true }
  });

  if (!resume) throw new Error("Resume not found.");

  return prisma.tailoredResume.findMany({
    where: { resumeId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      jobId: true,
      content: true,
      changeLog: true,
      approved: true,
      createdAt: true,
      updatedAt: true
    }
  });
}


export async function getResumeSource(userId: string, resumeId: string) {
  const resume = await prisma.resume.findFirst({
    where: { id: resumeId, userId },
    select: { id: true, fileName: true, extractedText: true }
  });

  if (!resume) throw new Error("Resume not found.");

  return resume;
}

export async function approveTailoredResume(
  userId: string,
  resumeId: string,
  tailoredId: string
) {
  const result = await prisma.tailoredResume.updateMany({
    where: {
      id: tailoredId,
      resumeId,
      resume: { userId }
    },
    data: { approved: true }
  });

  if (!result.count) throw new Error("Tailored resume not found.");

  return prisma.tailoredResume.findFirst({
    where: { id: tailoredId, resumeId },
    select: {
      id: true,
      approved: true,
      content: true,
      changeLog: true,
      updatedAt: true
    }
  });
}
