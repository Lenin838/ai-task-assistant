import Task from "../models/task.model.js";

interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: "LOW" | "MEDIUM" | "HIGH";
  status?: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  dueDate?: Date;
}

// Create task
export const createTask = async (data: CreateTaskInput) => {
  const task = await Task.create(data);
  return task;
};

// Get all tasks
export const getAllTasks = async () => {
  return await Task.find().sort({ createdAt: -1 });
};

// Get task by ID
export const getTaskById = async (taskId: string) => {
  return await Task.findById(taskId);
};

// Update task
export const updateTask = async (
  taskId: string,
  data: Partial<CreateTaskInput>
) => {
  return await Task.findByIdAndUpdate(taskId, data, {
    new: true,
    runValidators: true,
  });
};

// Delete task
export const deleteTask = async (taskId: string) => {
  return await Task.findByIdAndDelete(taskId);
};