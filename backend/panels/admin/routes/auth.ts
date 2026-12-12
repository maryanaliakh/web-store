import express from "express";
import bcrypt from "bcryptjs";
import { prisma as db } from "../../../db";

export const router = express.Router();

router.get("/auth/me", (_req, res) => {
  res.set("Cache-Control", "no-store").json({ user: res.locals.admin });
});

router.put("/auth/profile", async (req, res) => {
  const name = req.body?.name;
  if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
    res.status(400).json({ message: "Name must contain 1–100 characters." });
    return;
  }
  const user = await db.users.updateMany({
    where: { id: res.locals.admin.id, role: "admin", is_blocked: false },
    data: { name: name.trim() },
  });
  if (user.count !== 1) { res.status(403).json({ message: "Access denied." }); return; }
  res.json({ user: { ...res.locals.admin, name: name.trim() } });
});

router.put("/auth/password", async (req, res) => {
  const { currentPassword, newPassword } = req.body ?? {};
  if (typeof currentPassword !== "string" || !currentPassword || currentPassword.length > 1024 ||
      typeof newPassword !== "string" || newPassword.length < 8 || Buffer.byteLength(newPassword, "utf8") > 72) {
    res.status(400).json({ message: "Enter your current password and a new password of at least 8 characters (maximum 72 UTF-8 bytes)." });
    return;
  }
  if (currentPassword === newPassword) { res.status(400).json({ message: "Choose a different password." }); return; }
  const id = Number(res.locals.admin.id);
  const account = await db.users.findUnique({ where: { id }, select: { password: true } });
  if (!account?.password || !(await bcrypt.compare(currentPassword, account.password))) {
    res.status(400).json({ message: "Current password is incorrect or this account has no password." });
    return;
  }
  const password = await bcrypt.hash(newPassword, 12);
  const result = await db.users.updateMany({ where: { id, role: "admin", is_blocked: false, password: account.password }, data: { password } });
  if (result.count !== 1) { res.status(409).json({ message: "Account changed. Please try again." }); return; }
  res.json({ success: true });
});
