import { Router } from "express";
import { login, logout, me, register, updateMe } from "../controllers/authController.js";
import { authenticate } from "../middleware/authenticate.js";
import { authRateLimit } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";
import { loginSchema, registerSchema, updateProfileSchema } from "../validators/authValidators.js";
export const authRouter = Router();
authRouter.post("/register", authRateLimit, validate(registerSchema), register);
authRouter.post("/login", authRateLimit, validate(loginSchema), login);
authRouter.post("/logout", logout);
authRouter.get("/me", authenticate, me);
authRouter.patch("/me", authenticate, validate(updateProfileSchema), updateMe);
//# sourceMappingURL=authRoutes.js.map