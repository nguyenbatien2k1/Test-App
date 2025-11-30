import cors from "cors";
import rateLimit from "express-rate-limit";

// CORS configuration
export const corsConfig = cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
});

// Rate limiting configuration
export const apiLimiter = rateLimit({
  max: 100, // limit each IP to 100 requests per windowMs
  windowMs: 30 * 60 * 1000, // 30 minutes
});

// JWT Secret
export const JWT_SECRET = process.env.JWT_SECRET || "yunboi";
