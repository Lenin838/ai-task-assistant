import {
  createTask,
  getAllTasks,
  updateTask,
  deleteTask,
} from "./task.service.js";

export const executeTaskTool = async (
  toolName: string,
  args: Record<string, unknown>
) => {
  switch (toolName) {
    case "create_task": {
      const task = await createTask({
        title: String(args.title),
        description: args.description
          ? String(args.description)
          : undefined,
        priority: args.priority as "LOW" | "MEDIUM" | "HIGH" | undefined,
      });

      return {
        success: true,
        message: "Task created successfully",
        task,
      };
    }

    case "list_tasks": {
      const tasks = await getAllTasks();

      return {
        success: true,
        message: "Tasks retrieved successfully",
        tasks,
      };
    }

    case "update_task": {
      const { taskId, ...updateData } = args;

      const task = await updateTask(String(taskId), {
        ...(updateData.title !== undefined && {
          title: String(updateData.title),
        }),
        ...(updateData.priority !== undefined && {
          priority: updateData.priority as "LOW" | "MEDIUM" | "HIGH",
        }),
        ...(updateData.status !== undefined && {
          status: updateData.status as
            | "PENDING"
            | "IN_PROGRESS"
            | "COMPLETED",
        }),
      });

      return {
        success: Boolean(task),
        message: task
          ? "Task updated successfully"
          : "Task not found",
        task,
      };
    }

    case "delete_task": {
      const task = await deleteTask(String(args.taskId));

      return {
        success: Boolean(task),
        message: task
          ? "Task deleted successfully"
          : "Task not found",
      };
    }

    default:
      throw new Error(`Unknown tool: ${toolName}`);
  }
};