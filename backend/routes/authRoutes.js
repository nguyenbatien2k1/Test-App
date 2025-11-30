import express from "express";
import { apiLimiter } from "../config/app.js";
import { authenticateToken } from "../middleware/auth.js";
import {
  registerValidationRules,
  loginValidationRules,
} from "../validators/authValidators.js";
import {
  register,
  login,
  getCurrentUser,
  logout,
} from "../controllers/authController.js";

const router = express.Router();

// POST register
router.post("/register", apiLimiter, registerValidationRules, register);

// POST login
router.post("/login", apiLimiter, loginValidationRules, login);

// GET current user (verify token from cookie)
router.get("/me", authenticateToken, getCurrentUser);

// POST logout (clear cookie)
router.post("/logout", logout);

export default router;
