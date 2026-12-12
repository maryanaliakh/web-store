import type { Response } from "express";
import { Prisma } from "../../../db/generated/prisma/client";

export function handleRouteError(
  res: Response,
  error: unknown,
  validationErrorClass: new (...args: any[]) => Error,
  entityName: string
): void {
  if (error instanceof validationErrorClass) {
    res.status(400).json({ message: error.message });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      res.status(404).json({
        message: `${entityName} not found`,
      });
      return;
    }

    if (error.code === "P2002") {
      res.status(409).json({
        message: `${entityName} already exists`,
      });
      return;
    }

    if (error.code === "P2003") {
      res.status(400).json({
        message: "Invalid related record",
      });
      return;
    }
  }

  console.error(`${entityName} error:`, error);

  res.status(500).json({
    message: `Failed to process ${entityName.toLowerCase()}`,
  });
}
