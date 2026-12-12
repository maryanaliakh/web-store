import { Router } from "express";
import * as service from "../services/order";
import { OrderValidationError, OrderConflictError } from "../services/order";

export const router = Router();

const wrap =
  (fn: (req: any) => Promise<unknown>, status = 200) =>
  async (req: any, res: any) => {
    try {
      res.status(status).json(await fn(req));
    } catch (error) {
      if (error instanceof OrderConflictError) {
        res.status(409).json({ message: error.message });
      } else if (error instanceof OrderValidationError) {
        res.status(error.message === "Order not found" ? 404 : 400).json({ message: error.message });
      } else {
        console.error("Admin orders error:", error);
        res.status(500).json({ message: "Order operation failed" });
      }
    }
  };

router.get(
  "/orders",
  wrap((req) => service.listOrders(req.query))
);
router.get(
  "/orders/:id",
  wrap((req) => service.getOrder(req.params.id))
);
router.patch(
  "/orders/:id/status",
  wrap((req) => service.changeStatus(req.params.id, req.body, resAdminId(req)))
);
router.patch(
  "/orders/:id/tracking",
  wrap((req) => service.setTracking(req.params.id, req.body))
);
router.post(
  "/orders/:id/cancel",
  wrap((req) => service.cancelOrder(req.params.id, req.body, resAdminId(req)))
);
router.post(
  "/orders/:id/returns",
  wrap((req) => service.requestReturn(req.params.id, req.body), 201)
);
router.patch(
  "/orders/:id/returns/:returnId",
  wrap((req) => service.changeReturnStatus(req.params.id, req.params.returnId, req.body))
);
router.post(
  "/orders/:id/messages",
  wrap((req) => service.sendMessage(req.params.id, req.body, resAdminId(req)), 201)
);

function resAdminId(req: any): number | null {
  return typeof req.res?.locals?.admin?.id === "number" ? req.res.locals.admin.id : null;
}
