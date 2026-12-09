import { Router, type IRouter } from "express";
import multer from "multer";
import { requireAuth } from "../middlewares/auth.middleware.js";
import {
  uploadResume,
  getResumes,
  previewResumeFile,
  runResumeAnalysis,
  removeResume,
  createTailoredResume,
  getTailoredResumes,
  getResumeSourceText,
  approveResumeVersion,
} from "../controllers/resume.controller.js";

const router: IRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const allowed = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowed.includes(file.mimetype)) {
      return callback(new Error("Only PDF and DOCX files are supported."));
    }

    callback(null, true);
  },
});

router.use(requireAuth);
router.post("/", upload.single("resume"), uploadResume);
router.get("/", getResumes);
router.post("/:id/analyze", runResumeAnalysis);
router.get("/:id/source", getResumeSourceText);
router.get("/:id/file", previewResumeFile);
router.post("/:id/tailor", createTailoredResume);
router.get("/:id/tailored", getTailoredResumes);
router.patch("/:id/tailored/:tailoredId/approve", approveResumeVersion);
router.delete("/:id", removeResume);

export default router;
