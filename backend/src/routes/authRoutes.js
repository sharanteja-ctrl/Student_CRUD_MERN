import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordMaxBytes = 72;

function validateCredentials(email, password) {
  if (typeof email !== "string" || !emailPattern.test(email.trim())) {
    return "Enter a valid email address.";
  }
  if (typeof password !== "string" || Array.from(password).length < 8) {
    return "Password must contain at least 8 characters.";
  }
  if (Buffer.byteLength(password, "utf8") > passwordMaxBytes) {
    return "Password must be 72 bytes or fewer.";
  }
  return null;
}

function createToken(userId) {
  return jwt.sign({}, process.env.JWT_SECRET, {
    algorithm: "HS256",
    subject: String(userId),
    expiresIn: "1h"
  });
}

function publicUser(user) {
  return { id: user._id.toString(), email: user.email };
}

router.post("/register", async (req, res, next) => {
  const { email, password } = req.body || {};
  const validationError = validateCredentials(email, password);
  if (validationError) return res.status(400).json({ message: validationError });

  try {
    const user = await User.create({
      email: email.trim().toLowerCase(),
      passwordHash: await bcrypt.hash(password, 12)
    });
    res.status(201).json({ token: createToken(user._id), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "An account with this email already exists." });
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || !emailPattern.test(email.trim()) || typeof password !== "string") {
    return res.status(400).json({ message: "Enter a valid email address and password." });
  }
  if (Buffer.byteLength(password, "utf8") > passwordMaxBytes) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    res.json({ token: createToken(user._id), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

export default router;
