import { body } from "express-validator";

export const registerValidationRules = [
  body("username").notEmpty().withMessage("Username is required"),
  body("password").notEmpty().withMessage("Password is required"),
  // body("email").notEmpty().withMessage("Email is required"),
  // body("email").isEmail().withMessage("Invalid email"),
];

export const loginValidationRules = [
  body("username").notEmpty().withMessage("Username is required"),
  body("password").notEmpty().withMessage("Password is required"),
];
