import { Router } from "express";
import {
  addToHistory,
  getUserHistory,
  login,
  register,
  authMiddleware
} from "../controllers/user.controller.js";

const router = Router();

router.post("/login", login);
router.post("/register", register);

// Protect these routes with authentication middleware
router.post("/add_to_activity", authMiddleware, addToHistory);
router.get("/get_all_activity", authMiddleware, getUserHistory);

export default router;
