import { GoogleGenAI } from "@google/genai";
import { prisma } from "../../config/database.js";

function indiaDayStart() {
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return new Date(`${date}T00:00:00+05:30`);
}

function cleanArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string =>
    typeof item === "string" && item.trim().length > 0
  );
}

function fallbackMatch(resume: string, jd: string) {
  const dictionary = [
    "javascript", "typescript", "react", "next.js", "node.js",
    "express", "python", "java", "sql", "postgresql", "mongodb",
    "html", "css", "tailwind", "git", "docker", "aws",
    "figma", "rest api", "prisma", "vite", "redux",
    "angular", "vue", "graphql", "redis", "kubernetes",
    "communication", "leadership", "problem solving",
    "agile", "testing", "jest", "cypress"
  ];

  const resumeText = resume.toLowerCase();
  const jdText = jd.toLowerCase();

  const required = dictionary.filter(skill => jdText.includes(skill));
  const matching = required.filter(skill => resumeText.includes(skill));
  const missing = required.filter(skill => !resumeText.includes(skill));

  const coverage = required.length
    ? Math.round((matching.length / required.length) * 100)
    : 0;

  return {
    matchScore: coverage,
    matchingSkills: matching,
    missingSkills: missing,
    keywordAnalysis: {
      matched: matching,
      missing,
      coverage,
      experienceRelevance: "Requires detailed AI evaluation.",
      educationRelevance: "Requires detailed AI evaluation.",
      provider: "deterministic"
    },
    recommendations: [
      "Review the job requirements and compare them with your documented experience.",
      "Add relevant project outcomes where supported by genuine evidence.",
      "Include relevant keywords only when they accurately represent your abilities."
    ]
  };
}

export async function analyzeJobMatch(
  userId: string,
  input: {
    resumeId: string;
    title: string;
    company?: string;
    description: string;
  }
) {
  const title = input.title.trim();
  const company = input.company?.trim() || null;
  const description = input.description.trim();

  if (!input.resumeId) throw new Error("Please select a resume.");
  if (!title || title.length > 150) throw new Error("Enter a valid job title.");
  if (company && company.length > 150) throw new Error("Company name is too long.");
  if (description.length < 100 || description.length > 30000) {
    throw new Error("Job description must contain 100 to 30000 characters.");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { plan: true }
  });

  if (!user) throw new Error("User not found.");

  const isPremium = user.plan.toUpperCase() === "PREMIUM";

  if (!isPremium) {
    const count = await prisma.jobMatch.count({
      where: {
        job: { userId },
        createdAt: { gte: indiaDayStart() }
      }
    });

    if (count >= 2) {
      throw new Error("DAILY_LIMIT_REACHED");
    }
  }

  const resume = await prisma.resume.findFirst({
    where: { id: input.resumeId, userId },
    select: { id: true, extractedText: true, fileName: true }
  });

  if (!resume) throw new Error("Resume not found.");

  let job = await prisma.job.findFirst({
    where: {
      userId,
      title,
      company,
      description
    }
  });

  if (!job) {
    job = await prisma.job.create({
      data: { userId, title, company, description }
    });
  }

  let result = fallbackMatch(resume.extractedText, description);

  if (process.env.GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: `
You are a professional ATS and recruitment analysis engine.

Compare the resume against the job description.
Use ONLY evidence explicitly present in the resume.
Never invent skills, qualifications, experience, achievements or projects.
A missing keyword means it was not found in the resume, NOT that the candidate definitely lacks it.
Do not reward a skill merely because it appears in the job description.
Evaluate relevance of actual documented experience and education.

Return ONLY valid JSON:
{
  "matchScore": 0,
  "matchingSkills": ["skills supported by resume"],
  "missingSkills": ["job requirements not found in resume"],
  "keywordAnalysis": {
    "matched": ["ATS keywords found"],
    "missing": ["ATS keywords not found"],
    "coverage": 0,
    "experienceRelevance": "Evidence-based explanation",
    "educationRelevance": "Evidence-based explanation"
  },
  "recommendations": ["specific honest improvements"]
}

matchScore and coverage must be integers from 0 to 100.
Keep recommendations specific and evidence-based.

RESUME:
${resume.extractedText.slice(0, 22000)}

JOB TITLE:
${title}

COMPANY:
${company || "Not specified"}

JOB DESCRIPTION:
${description.slice(0, 18000)}
`
      });

      const raw = response.text?.trim() || "";
      const cleaned = raw
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "");

      const parsed = JSON.parse(cleaned);

      if (
        Number.isFinite(parsed.matchScore) &&
        Array.isArray(parsed.matchingSkills) &&
        Array.isArray(parsed.missingSkills) &&
        parsed.keywordAnalysis &&
        Array.isArray(parsed.recommendations)
      ) {
        result = {
          matchScore: Math.max(0, Math.min(100, Math.round(parsed.matchScore))),
          matchingSkills: cleanArray(parsed.matchingSkills),
          missingSkills: cleanArray(parsed.missingSkills),
          keywordAnalysis: {
            matched: cleanArray(parsed.keywordAnalysis.matched),
            missing: cleanArray(parsed.keywordAnalysis.missing),
            coverage: Math.max(0, Math.min(100,
              Math.round(Number(parsed.keywordAnalysis.coverage) || 0)
            )),
            experienceRelevance: String(parsed.keywordAnalysis.experienceRelevance || ""),
            educationRelevance: String(parsed.keywordAnalysis.educationRelevance || ""),
            provider: "gemini"
          },
          recommendations: cleanArray(parsed.recommendations)
        };
      }
    } catch (error) {
      console.error("Gemini job analysis failed; using deterministic matching:", error);
    }
  }

  const saved = await prisma.jobMatch.create({
    data: {
      jobId: job.id,
      resumeId: resume.id,
      matchScore: result.matchScore,
      matchingSkills: result.matchingSkills as any,
      missingSkills: result.missingSkills as any,
      keywordAnalysis: result.keywordAnalysis as any,
      recommendations: result.recommendations as any
    }
  });

  return {
    ...saved,
    job: {
      id: job.id,
      title: job.title,
      company: job.company
    },
    resume: {
      id: resume.id,
      fileName: resume.fileName
    },
    analysisProvider: result.keywordAnalysis.provider
  };
}

export async function listJobAnalyses(userId: string, resumeId?: string) {
  return prisma.jobMatch.findMany({
    where: {
      job: { userId },
      ...(resumeId ? { resumeId } : {})
    },
    include: {
      job: {
        select: {
          id: true,
          title: true,
          company: true,
          description: true
        }
      },
      resume: {
        select: {
          id: true,
          fileName: true
        }
      }
    },
    orderBy: { createdAt: "desc" }
  });
}


function insightArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string =>
    typeof item === "string" && item.trim().length > 0
  );
}

export async function dismissCareerInsight(
  userId: string,
  itemType: "SKILL" | "RECOMMENDATION",
  itemValue: string
) {
  const normalizedValue = itemValue.trim().toLowerCase();

  if (!normalizedValue) throw new Error("INVALID_INSIGHT_VALUE");

  return prisma.insightDismissal.upsert({
    where: {
      userId_itemType_itemValue: {
        userId,
        itemType,
        itemValue: normalizedValue
      }
    },
    update: {},
    create: { userId, itemType, itemValue: normalizedValue }
  });
}

export async function getCareerInsights(userId: string) {
  const [analyses, dismissals] = await Promise.all([
    prisma.jobMatch.findMany({
    where: { job: { userId } },
    include: {
      job: { select: { id: true, title: true, company: true } },
      resume: { select: { id: true, fileName: true } }
    },
    orderBy: { createdAt: "desc" }
    }),
    prisma.insightDismissal.findMany({
      where: { userId },
      select: { itemType: true, itemValue: true }
    })
  ]);

  const dismissedSkills = new Set(
    dismissals.filter(item => item.itemType === "SKILL").map(item => item.itemValue)
  );
  const dismissedRecommendations = new Set(
    dismissals.filter(item => item.itemType === "RECOMMENDATION").map(item => item.itemValue)
  );

  if (!analyses.length) {
    return {
      hasData: false,
      analysisCount: 0,
      averageMatchScore: 0,
      latestMatchScore: null,
      topMissingSkills: [],
      topMatchingSkills: [],
      recommendations: [],
      recentAnalyses: []
    };
  }

  const missing = new Map<string, { name: string; count: number }>();
  const matching = new Map<string, { name: string; count: number }>();
  const recommendations = new Map<string, number>();

  for (const item of analyses) {
    for (const skill of insightArray(item.missingSkills)) {
      const key = skill.toLowerCase();
      const current = missing.get(key);
      missing.set(key, { name: current?.name || skill, count: (current?.count || 0) + 1 });
    }

    for (const skill of insightArray(item.matchingSkills)) {
      const key = skill.toLowerCase();
      const current = matching.get(key);
      matching.set(key, { name: current?.name || skill, count: (current?.count || 0) + 1 });
    }

    for (const recommendation of insightArray(item.recommendations)) {
      const key = recommendation.trim();
      recommendations.set(key, (recommendations.get(key) || 0) + 1);
    }
  }

  const averageMatchScore = Math.round(
    analyses.reduce((sum, item) => sum + item.matchScore, 0) / analyses.length
  );

  return {
    hasData: true,
    analysisCount: analyses.length,
    averageMatchScore,
    latestMatchScore: analyses[0].matchScore,
    topMissingSkills: [...missing.values()].filter(item => !dismissedSkills.has(item.name.toLowerCase())).sort((a, b) => b.count - a.count).slice(0, 8),
    topMatchingSkills: [...matching.values()].sort((a, b) => b.count - a.count).slice(0, 8),
    recommendations: [...recommendations.entries()]
      .filter(([text]) => !dismissedRecommendations.has(text.toLowerCase()))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([text, frequency]) => ({ text, frequency })),
    recentAnalyses: analyses.slice(0, 6).map(item => ({
      id: item.id,
      title: item.job.title,
      company: item.job.company,
      resumeName: item.resume.fileName,
      matchScore: item.matchScore,
      createdAt: item.createdAt
    }))
  };
}

export async function deleteJobAnalysis(userId: string, analysisId: string) {
  const analysis = await prisma.jobMatch.findFirst({
    where: {
      id: analysisId,
      job: { userId }
    },
    select: { jobId: true }
  });

  if (!analysis) throw new Error("ANALYSIS_NOT_FOUND");

  await prisma.$transaction(async (tx) => {
    await tx.jobMatch.deleteMany({
      where: { jobId: analysis.jobId }
    });

    await tx.job.deleteMany({
      where: {
        id: analysis.jobId,
        userId
      }
    });
  });

  return { success: true };
}

export async function getDailyAnalysisUsage(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { plan: true }
  });

  if (!user) throw new Error("User not found.");

  const used = await prisma.jobMatch.count({
    where: {
      job: { userId },
      createdAt: { gte: indiaDayStart() }
    }
  });

  const isPremium = user.plan.toUpperCase() === "PREMIUM";

  return {
    plan: user.plan,
    limit: isPremium ? null : 2,
    used,
    remaining: isPremium ? null : Math.max(0, 2 - used)
  };
}
