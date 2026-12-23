import { Router } from "express";
import { chatWithAIController } from "../controllers/ai.controller.js";

const router = Router();

router.post("/chat", chatWithAIController);

export default router;