import "dotenv/config";
import express from "express";
import connectDB from "./config/database.js";
import taskRoutes from "./routes/task.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import { connectMCPServer } from "./mcp/mcp-client.js";

const app = express();

const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

app.use("/api/tasks", taskRoutes);
app.use("/api/ai", aiRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "AI Task Assistant API is running",
  });
});

const startServer = async (): Promise<void> => {
  await connectDB();

  await connectMCPServer();

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
};

startServer();