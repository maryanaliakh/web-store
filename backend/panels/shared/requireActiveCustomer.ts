import type { Request, Response, NextFunction } from "express";
import { prisma as db } from "../../db";
import { verifyAuthToken } from "../../services/auth";

// Mount on authenticated customer endpoints AFTER the session/cookie parser.
// This guard looks up current database state on each request, so existing tokens
// cannot continue making authenticated requests after a block.
export async function requireActiveCustomer(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.authToken;
    const id = token ? verifyAuthToken(token) : null;
    if (!id) {
      res.status(401).json({ message: "Not authenticated" });
      return;
    }

    const user = await db.users.findUnique({
      where: { id },
      select: { id: true, is_blocked: true },
    });

    if (!user || user.is_blocked) {
      res.status(403).json({ message: "This account is blocked" });
      return;
    }

    res.locals.customerId = id;
    next();
  } catch (error) {
    next(error);
  }
}
