import { Router } from "express";
import { getDashboardStats } from "../services/dashboard";

export const router = Router();

router.get("/dashboard", async (_req, res) => {
  try {
    const stats = await getDashboardStats();

    res.json(stats);
  } catch (error) {
    console.error("Dashboard error:", error);

    res.status(500).json({
      message: "Failed to load dashboard",
    });
  }
});

export default router;
