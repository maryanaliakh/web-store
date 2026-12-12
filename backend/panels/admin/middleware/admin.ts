import { prisma as db } from "../../../db";
import type { Request, Response, NextFunction } from "express";

import { verifyAuthToken } from "../../../services/auth";
import * as userService from "../../../services/user";

export async function admin(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.authToken;

    if (typeof token !== "string") {
      res.status(401).json({
        message: "Not authenticated",
      });
      return;
    }

    const userId = verifyAuthToken(token);

    if (!userId) {
      res.status(401).json({
        message: "Invalid or expired token",
      });
      return;
    }

    const user = await userService.getUserById(userId);

    if (!user) {
      res.status(401).json({
        message: "User not found",
      });
      return;
    }

    if (user.role !== "admin") {
      res.status(403).json({
        message: "Admin access required",
      });
      return;
    }

    const account = await db.users.findUnique({ where: { id: user.id }, select: { is_blocked: true } });
    const staff = (
      await db.$queryRaw<
        { permission: string; enabled: boolean }[]
      >`SELECT permission,enabled FROM admin_staff WHERE user_id=${user.id}`
    )[0];
    const allowed: Record<string, string[]> = {
      catalog: ["products", "categories", "subcategories", "collections", "discounts", "inventory"],
      fulfillment: ["orders", "fulfillment"],
      content: ["content"],
    };
    const scope = req.path.split("/")[1] ?? "";
    const fulfillmentSettings =
      staff?.permission === "fulfillment" &&
      ((req.method === "GET" && req.path === "/settings") ||
        (/^\/settings\/(shipping|payments|returns)(?:\/\d+)?$/.test(req.path) && ["POST", "PUT"].includes(req.method)));
    if (
      !account ||
      account.is_blocked ||
      (staff &&
        (!staff.enabled ||
          (!(req.path === "/auth/me" && req.method === "GET") &&
            !(req.method === "PUT" && ["/auth/profile", "/auth/password"].includes(req.path)) && !fulfillmentSettings && !allowed[staff.permission]?.includes(scope))))
    ) {
      res.status(403).json({ message: "Access denied" });
      return;
    }
    res.locals.admin = { ...user, permission: staff?.permission ?? "owner" };
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
      const path = req.path;
      res.on("finish", () => {
        if (res.statusCode < 200 || res.statusCode >= 300) return;
        void db.$executeRaw`INSERT INTO admin_audit(admin_id,method,path,status) VALUES(${user.id},${req.method},${path},${res.statusCode})`.catch(
          (error) => console.error("Audit write failed", error)
        );
      });
    }

    next();
  } catch (error) {
    next(error);
  }
}
