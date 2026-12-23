import type { FunctionDeclaration } from "@google/genai";

export const taskTools: FunctionDeclaration[] = [
  {
    name: "create_task",
    description: "Create a new task in the task management application.",
    parametersJsonSchema: {
      type: "object",
      properties: {
        title: {
          type: "string",
          description: "The title of the task.",
        },
        description: {
          type: "string",
          description: "Optional details about the task.",
        },
        priority: {
          type: "string",
          enum: ["LOW", "MEDIUM", "HIGH"],
          description: "The priority of the task.",
        },
      },
      required: ["title"],
    },
  },
  {
    name: "list_tasks",
    description: "Retrieve all tasks from the task management application.",
    parametersJsonSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "update_task",
    description: "Update an existing task using its MongoDB ID.",
    parametersJsonSchema: {
      type: "object",
      properties: {
        taskId: {
          type: "string",
          description: "The MongoDB ID of the task.",
        },
        title: {
          type: "string",
          description: "The updated task title.",
        },
        priority: {
          type: "string",
          enum: ["LOW", "MEDIUM", "HIGH"],
          description: "The updated task priority.",
        },
        status: {
          type: "string",
          enum: ["PENDING", "IN_PROGRESS", "COMPLETED"],
          description: "The updated task status.",
        },
      },
      required: ["taskId"],
    },
  },
  {
    name: "delete_task",
    description: "Delete an existing task using its MongoDB ID.",
    parametersJsonSchema: {
      type: "object",
      properties: {
        taskId: {
          type: "string",
          description: "The MongoDB ID of the task to delete.",
        },
      },
      required: ["taskId"],
    },
  },
];