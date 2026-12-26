import { Router } from "express";
import { chatWithAIController,analyzeTaskProgressController } from "../controllers/ai.controller.js";

const router = Router();

router.post("/chat", chatWithAIController);
router.get("/analyze-progress", analyzeTaskProgressController);

export default router;