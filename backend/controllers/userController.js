import bcrypt from "bcryptjs";
import { validationResult } from "express-validator";
import { prisma } from "../lib/prisma.js";

// GET all users (protected route - requires authentication)
export const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, username: true, email: true, role: true }, // Don't return password
    });

    // USER role can only see username and email, not role
    if (req.user.role === "USER") {
      const limitedUsers = users.map((u) => ({
        id: u.id,
        username: u.username,
        email: u.email,
      }));
      return res.json(limitedUsers);
    }

    // ADMIN and MODERATOR can see all info including roles
    return res.json(users);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// POST create user (only ADMIN can create users)
export const createUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { username, password, email, role } = req.body;

    // Hash password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    // Validate role if provided (only ADMIN can set roles)
    const userRole =
      role && ["USER", "MODERATOR", "ADMIN"].includes(role) ? role : "USER"; // Default to USER if not provided or invalid

    const user = await prisma.user.create({
      data: { username, password: hashedPassword, email, role: userRole },
      select: { id: true, username: true, email: true, role: true }, // Don't return password
    });
    return res.json(user);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// PUT update user
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, password, email, role } = req.body;

    // Get target user
    const targetUser = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true },
    });

    if (!targetUser) {
      return res.status(404).json({ error: "User not found" });
    }

    // Authorization checks
    if (req.user.role === "USER") {
      // USER can only update themselves
      if (req.user.id !== id) {
        return res
          .status(403)
          .json({ error: "You can only update your own profile" });
      }
    } else if (req.user.role === "MODERATOR") {
      // MODERATOR cannot update ADMIN users
      if (targetUser.role === "ADMIN") {
        return res.status(403).json({ error: "Cannot update ADMIN users" });
      }
    }
    // ADMIN can update anyone

    // Prepare update data
    const updateData = { username, email };

    // Only update password if provided
    if (password && password.trim() !== "") {
      const hashedPassword = await bcrypt.hash(password, 10);
      updateData.password = hashedPassword;
    }

    // Only ADMIN can change roles
    if (role && req.user.role === "ADMIN") {
      updateData.role = role;
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: { id: true, username: true, email: true, role: true }, // Don't return password
    });
    return res.json(user);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// DELETE user (only ADMIN can delete users)
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent deleting yourself
    if (req.user.id === id) {
      return res.status(400).json({ error: "Cannot delete your own account" });
    }

    await prisma.user.delete({ where: { id } });
    return res.json({ message: "User deleted" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
