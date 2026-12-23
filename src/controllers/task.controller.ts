import { Request, Response } from "express";

import {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
} from "../services/task.service.js";

// Create task
export const createTaskController = async (
  req: Request,
  res: Response
) => {
  try {
    const task = await createTask(req.body);

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create task",
    });
  }
};

// Get all tasks
export const getAllTasksController = async (
  req: Request,
  res: Response
) => {
  try {
    const tasks = await getAllTasks();

    res.status(200).json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve tasks",
    });
  }
};

// Get task by ID
export const getTaskByIdController = async (
  req: Request,
  res: Response
) => {
  try {
    const task = await getTaskById(String(req.params.id));

    if (!task) {
      res.status(404).json({
        success: false,
        message: "Task not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve task",
    });
  }
};

// Update task
export const updateTaskController = async (
  req: Request,
  res: Response
) => {
  try {
    const task = await updateTask(String(req.params.id), req.body);

    if (!task) {
      res.status(404).json({
        success: false,
        message: "Task not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update task",
    });
  }
};

// Delete task
export const deleteTaskController = async (
  req: Request,
  res: Response
) => {
  try {
    const task = await deleteTask(String(req.params.id));

    if (!task) {
      res.status(404).json({
        success: false,
        message: "Task not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete task",
    });
  }
};