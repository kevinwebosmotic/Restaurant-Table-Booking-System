import { Response } from "express";
import { AuthenticatedRequest } from "../interfaces/express.interface";
import { successResponse, errorResponse } from "../utils/response";
import {
  createTableService,
  getTablesService,
  updateTableService,
  deleteTableService
} from "./table.service";

export const createTable = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const table = await createTableService(req.body, req.user?.id as string);
    return successResponse(res, table, "Table created successfully");
  } catch (error: any) {
    if (error.message === "Restaurant not found") {
      return errorResponse(res, "Restaurant not found", 404);
    }
    if (error.message === "Forbidden") {
      return errorResponse(res, "Forbidden: You can only add tables to your own restaurant", 403);
    }
    return errorResponse(res, "Error creating table", 500);
  }
};

export const getTables = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const list = await getTablesService(req.params.restaurantId);
    if (list.length === 0) {
      return successResponse(res, [], "No tables found for this restaurant");
    }
    return successResponse(res, list, "Tables retrieved successfully");
  } catch (error) {
    return errorResponse(res, "Error fetching tables", 500);
  }
};

export const updateTable = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return errorResponse(res, "No fields provided to update", 400);
    }
    const table = await updateTableService(req.params.id, req.body);
    return successResponse(res, table, "Table updated successfully");
  } catch (error: any) {
    if (error.message === "Table not found") {
      return errorResponse(res, "Table not found", 404);
    }
    return errorResponse(res, "Error updating table", 500);
  }
};

export const deleteTable = async (req: AuthenticatedRequest, res: Response) => {
  try {
    await deleteTableService(req.params.id);
    return successResponse(res, null, "Table deleted successfully");
  } catch (error: any) {
    if (error.message === "Table not found") {
      return errorResponse(res, "Table not found", 404);
    }
    return errorResponse(res, "Error deleting table", 500);
  }
};
