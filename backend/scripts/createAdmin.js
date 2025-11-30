import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client.js";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function createAdmin() {
  try {
    const username = "admin";
    const password = "1234";
    const email = "admin@example.com";

    // Check if admin already exists
    const existingAdmin = await prisma.user.findFirst({
      where: { username },
    });

    if (existingAdmin) {
      console.log("Admin user already exists!");
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin user
    const admin = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        email,
        role: "ADMIN",
      },
    });

    console.log("Admin user created successfully!");
    console.log("Username:", admin.username);
    console.log("Password:", password);
    console.log("Role:", admin.role);
  } catch (error) {
    console.error("Error creating admin user:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();
