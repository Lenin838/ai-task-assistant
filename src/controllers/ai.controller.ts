import type { Request, Response } from "express";
import { generateAIResponse,analyzeTaskProgress } from "../services/ai.service.js";

export const chatWithAIController = async (
  req: Request,
  res: Response
): Promise<void> => {

    console.log("AI Controller Called");
console.log("Request Body:", req.body);
  try {
    const { message } = req.body ?? {};

    // console.log("Request body:", req.body);

    if (!message || typeof message !== "string") {
      res.status(400).json({
        success: false,
        message: "A valid message is required",
      });
      return;
    }

    const aiResponse = await generateAIResponse(message);

    res.status(200).json({
      success: true,
      message: "AI response generated successfully",
      data: {
        response: aiResponse,
      },
    });
  } catch (error) {
    console.error("AI Controller Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to generate AI response",
    });
  }
};

export const analyzeTaskProgressController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const analysis = await analyzeTaskProgress();

    res.status(200).json({
      success: true,
      message: "Task progress analyzed successfully",
      analysis,
    });
  } catch (error) {
    console.error("Task progress analysis controller error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to analyze task progress",
    });
  }
};