import { Request, Response } from "express";
import { registerUser, loginUser, refreshAccessTokenService, logoutUser } from "./user.service";
import { successResponse, errorResponse } from "../utils/response";
import { AuthenticatedRequest } from "../interfaces/express.interface";

export const register = async (req: Request, res: Response) => {
  try {
    console.log("h");
    console.log("j");
    
    const user = await registerUser(req.body);
    const { password, refreshToken, ...userWithoutSensitiveData } = (user as any).toObject();
    return successResponse(res, userWithoutSensitiveData, "User registered successfully");
  } catch (error: any) {
    if (error.code === 11000) {
      return errorResponse(res, "Email already registered. Please use a different email.", 409);
    }
    return errorResponse(res, "Error registering user", 500);
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const result = await loginUser(req.body.email, req.body.password);
    const { password, refreshToken, ...userWithoutSensitiveData } = (result.user as any).toObject();

    return successResponse(res, {
      user: userWithoutSensitiveData,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken
    }, "Login successful");
  } catch (error: any) {
    if (error.message === "User not found" || error.message === "Invalid credentials") {
      return errorResponse(res, "Invalid email or password", 401);
    }
    return errorResponse(res, "Error logging in", 500);
  }
};

export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return errorResponse(res, "Refresh token is required", 400);
    }

    const result = await refreshAccessTokenService(refreshToken);
    return successResponse(res, result, "Access token refreshed successfully");
  } catch (error: any) {
    if (error.message === "Invalid or expired refresh token") {
      return errorResponse(res, "Invalid or expired refresh token. Please login again.", 401);
    }
    if (error.message === "Refresh token revoked") {
      return errorResponse(res, "Session expired. Please login again.", 401);
    }
    return errorResponse(res, "Error refreshing token", 500);
  }
};

export const logout = async (req: AuthenticatedRequest, res: Response) => {
  try {
    await logoutUser(req.user?.id as string);
    return successResponse(res, null, "Logged out successfully");
  } catch (error) {
    return errorResponse(res, "Error logging out", 500);
  }
};
