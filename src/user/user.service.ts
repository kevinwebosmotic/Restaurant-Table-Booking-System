import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError";
import {
    createUser,
    findUserByEmail,
    findUserById,
    updateRefreshToken,
    findUserByRefreshToken
} from "./user.dao";

const generateAccessToken = (user: any) => {
    return jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET as string,
        { expiresIn: "15m" }
    );
};

const generateRefreshToken = (user: any) => {
    return jwt.sign(
        { id: user._id },
        process.env.JWT_REFRESH_SECRET as string,
        { expiresIn: "7d" }
    );
};

export const registerUser = async (data: any) => {
    const hashed = await bcrypt.hash(data.password, 10);
    return await createUser({ ...data, email: data.email.toLowerCase().trim(), password: hashed });
};

export const loginUser = async (email: string, password: string) => {
    const user: any = await findUserByEmail(email.toLowerCase().trim());
    if (!user) throw new AppError("Invalid email or password", 401);

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new AppError("Invalid email or password", 401);

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    await updateRefreshToken(user._id, refreshToken);

    return { user, accessToken, refreshToken };
};

export const refreshAccessTokenService = async (refreshToken: string) => {
    if (!refreshToken) throw new AppError("Refresh token is required", 400);

    try {
        jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET as string);
    } catch {
        throw new AppError("Invalid or expired refresh token. Please login again.", 401);
    }

    const user: any = await findUserByRefreshToken(refreshToken);
    if (!user) throw new AppError("Session expired. Please login again.", 401);

    return { accessToken: generateAccessToken(user) };
};

export const logoutUser = async (userId: string) => {
    await updateRefreshToken(userId, null);
};
