import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../interfaces/express.interface";
import { UserRole } from "../enums";
import { errorResponse } from "../utils/response";
import { AppError } from "../utils/AppError";

export const requireOwner = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        if (req.user?.role !== UserRole.OWNER) {
            throw new AppError("Forbidden: Only restaurant owners can perform this action", 403);
        }
        next();
    } catch (error: any) {
        if (error instanceof AppError) return errorResponse(res, error.message, error.statusCode);
        return errorResponse(res, "Authorization error", 500);
    }
};
