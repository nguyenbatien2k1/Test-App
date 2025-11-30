import express from "express";
import cookieParser from "cookie-parser";
import { corsConfig } from "./config/app.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";

const app = express();

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(corsConfig);

// Routes
app.use("/api", authRoutes);
app.use("/users", userRoutes);

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
