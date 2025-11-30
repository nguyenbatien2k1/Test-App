import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { validationResult } from "express-validator";
import { prisma } from "../lib/prisma.js";
import { JWT_SECRET } from "../config/app.js";

// Helper function to set JWT cookie
const setTokenCookie = (res, userId, username) => {
  const token = jwt.sign({ userId, username }, JWT_SECRET, {
    expiresIn: "7d",
  });

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // HTTPS only in production
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

// POST register
export const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { username, password, email } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: { username },
    });

    if (existingUser) {
      return res.status(400).json({ error: "Username already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user with default role USER
    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        email,
        role: "USER", // Default role for new registrations
      },
    });

    // Set token in HTTP-only cookie
    setTokenCookie(res, user.id, user.username);

    // Return user info (token is in cookie, not in response)
    return res.json({
      message: "User registered successfully",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// POST login
export const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { username, password } = req.body;

    // Find user
    const user = await prisma.user.findFirst({
      where: { username },
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    // Set token in HTTP-only cookie
    setTokenCookie(res, user.id, user.username);

    // Return user info (token is in cookie, not in response)
    return res.json({
      message: "Login successful",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// GET current user (verify token from cookie)
export const getCurrentUser = async (req, res) => {
  // req.user is already set by authenticateToken middleware
  return res.json({ user: req.user });
};

// POST logout (clear cookie)
export const logout = (req, res) => {
  res.clearCookie("token");
  return res.json({ message: "Logout successful" });
};
