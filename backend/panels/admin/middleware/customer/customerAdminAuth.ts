import type { Request, Response, NextFunction } from "express";
import { prisma as db } from "../../../../db";
import { verifyAuthToken } from "../../../../services/auth";

export async function requireCustomerAdmin(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.authToken;
    const id = token ? verifyAuthToken(token) : null;
    if (!id) {
      res.status(401).json({ message: "Not authenticated" });
      return;
    }

    const admin = await db.users.findUnique({
      where: { id },
      select: { id: true, role: true, is_blocked: true },
    });

    if (!admin || admin.is_blocked || admin.role !== "admin") {
      res.status(403).json({ message: "Admin access required" });
      return;
    }

    res.locals.adminId = admin.id;
    next();
  } catch (error) {
    next(error);
  }
}
