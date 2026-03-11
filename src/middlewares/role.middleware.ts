import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../interfaces/express.interface";
import { UserRole } from "../enums";
import { errorResponse } from "../utils/response";

export const requireOwner = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (req.user?.role !== UserRole.OWNER) {
        return errorResponse(res, "Forbidden: Only restaurant owners can perform this action", 403);
    }
    next();
};
