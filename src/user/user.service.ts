import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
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
    { expiresIn: "15m" }  // short-lived
  );
};

const generateRefreshToken = (user: any) => {
  return jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET as string,
    { expiresIn: "7d" }  // long-lived
  );
};

export const registerUser = async (data: any) => {
  const hashed = await bcrypt.hash(data.password, 10);
  return await createUser({ ...data, password: hashed });
};

export const loginUser = async (email: string, password: string) => {
  const user: any = await findUserByEmail(email);
  if (!user) throw new Error("User not found");

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new Error("Invalid credentials");

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // Store refresh token in DB
  await updateRefreshToken(user._id, refreshToken);

  return { user, accessToken, refreshToken };
};

export const refreshAccessTokenService = async (refreshToken: string) => {
  if (!refreshToken) throw new Error("Refresh token required");

  // Verify the token is valid JWT
  let decoded: any;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET as string);
  } catch {
    throw new Error("Invalid or expired refresh token");
  }

  // Check token exists in DB (not logged out)
  const user: any = await findUserByRefreshToken(refreshToken);
  if (!user) throw new Error("Refresh token revoked");

  // Issue new access token
  const newAccessToken = generateAccessToken(user);

  return { accessToken: newAccessToken };
};

export const logoutUser = async (userId: string) => {
  // Revoke refresh token from DB
  await updateRefreshToken(userId, null);
};
