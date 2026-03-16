import { Request, Response } from "express";
import { registerUser, loginUser, refreshAccessTokenService, logoutUser } from "./user.service";
import { successResponse, errorResponse } from "../utils/response";
import { AuthenticatedRequest } from "../interfaces/express.interface";
import { AppError } from "../utils/AppError";

export const register = async (req: Request, res: Response) => {
    try {
        const user = await registerUser(req.body);
        const { password, refreshToken, ...safeUser } = (user as any).toObject();
        return successResponse(res, safeUser, "User registered successfully");
    } catch (error: any) {
        if (error.code === 11000) return errorResponse(res, "Email already registered. Please use a different email.", 409);
        if (error instanceof AppError) return errorResponse(res, error.message, error.statusCode);
        return errorResponse(res, "Error registering user", 500);
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const result = await loginUser(req.body.email, req.body.password);
        const { password, refreshToken, ...safeUser } = (result.user as any).toObject();
        return successResponse(res, { user: safeUser, accessToken: result.accessToken, refreshToken: result.refreshToken }, "Login successful");
    } catch (error: any) {
        if (error instanceof AppError) return errorResponse(res, error.message, error.statusCode);
        return errorResponse(res, "Error logging in", 500);
    }
};

export const refreshToken = async (req: Request, res: Response) => {
    try {
        const result = await refreshAccessTokenService(req.body.refreshToken);
        return successResponse(res, result, "Access token refreshed successfully");
    } catch (error: any) {
        if (error instanceof AppError) return errorResponse(res, error.message, error.statusCode);
        return errorResponse(res, "Error refreshing token", 500);
    }
};

export const logout = async (req: AuthenticatedRequest, res: Response) => {
    try {
        await logoutUser(req.user?.id as string);
        return successResponse(res, null, "Logged out successfully");
    } catch (error: any) {
        if (error instanceof AppError) return errorResponse(res, error.message, error.statusCode);
        return errorResponse(res, "Error logging out", 500);
    }
};
