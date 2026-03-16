import { Router } from "express";
import { register, login, refreshToken, logout } from "./user.controller";
import { validate } from "../middlewares/validate.middleware";
import { registerSchema, loginSchema, refreshTokenSchema } from "./user.validator";
import { auth } from "../middlewares/auth.middleware";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/refresh", validate(refreshTokenSchema), refreshToken);
router.post("/logout", auth, logout);

export default router;
