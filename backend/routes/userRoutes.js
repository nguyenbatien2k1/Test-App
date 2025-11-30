import express from "express";
import { apiLimiter } from "../config/app.js";
import { authenticateToken, authorize } from "../middleware/auth.js";
import { registerValidationRules } from "../validators/authValidators.js";
import {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/userController.js";

const router = express.Router();

// GET all users (protected route - requires authentication)
router.get("/", authenticateToken, getAllUsers);

// POST create user (only ADMIN can create users)
router.post(
  "/",
  apiLimiter,
  registerValidationRules,
  authenticateToken,
  authorize("ADMIN"),
  createUser
);

// PUT update user
router.put("/:id", authenticateToken, updateUser);

// DELETE user (only ADMIN can delete users)
router.delete("/:id", authenticateToken, authorize("ADMIN"), deleteUser);

export default router;
