import jwt from "jsonwebtoken";
import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../interfaces/express.interface";
import { errorResponse } from "../utils/response";
import { AppError } from "../utils/AppError";

export const auth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) throw new AppError("Access denied: No token provided", 401);
        const decoded: any = jwt.verify(token, process.env.JWT_SECRET as string);
        req.user = decoded;
        next();
    } catch (error: any) {
        if (error instanceof AppError) return errorResponse(res, error.message, error.statusCode);
        return errorResponse(res, "Access denied: Invalid or expired token", 401);
    }
};
