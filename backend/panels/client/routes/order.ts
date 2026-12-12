import { createReturnRequest, ReturnConflict } from "../../shared/returns";
import express from "express";
import * as orderService from "../services/order";
import { verifyAuthToken } from "../../../services/auth";

export const router = express.Router();

router.post("/api/orders", async (req, res) => {
  try {
    const token = req.cookies?.authToken;

    const order = await orderService.createOrder(req.body, token);

    res.status(201).json({
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    const validationErrors: Record<string, string> = {
      STORE_MAINTENANCE: "Checkout is temporarily unavailable",
      CUSTOMER_FIELDS_REQUIRED: "Customer information is required",
      CART_IS_EMPTY: "Your cart is empty",
      INVALID_PAYMENT_METHOD: "Invalid payment method",
      INVALID_SHIPPING_OPTION: "Invalid shipping option",
      INVALID_CART_ITEM: "Invalid cart item",
      INVALID_AUTH_TOKEN: "Authentication expired. Please sign in again.",
      SHIPPING_OPTION_NOT_FOUND: "Shipping option not found",
      PRODUCT_VARIANT_NOT_FOUND: "One or more product variants were not found",
      DUPLICATE_CART_ITEMS: "Duplicate cart items are not allowed",
    };

    if (message.startsWith("INSUFFICIENT_STOCK:")) {
      res.status(409).json({
        message: "Insufficient stock for one or more products",
      });
      return;
    }

    if (validationErrors[message]) {
      const status = message === "INVALID_AUTH_TOKEN" ? 401 : 400;

      res.status(status).json({
        message: validationErrors[message],
      });
      return;
    }

    console.error("Create order error:", error);

    res.status(500).json({
      message: "Could not create order",
    });
  }
});

router.get("/api/orders", async (req, res) => {
  try {
    const token = req.cookies?.authToken;

    if (!token) {
      res.status(401).json({
        message: "Please sign in to view your orders",
      });
      return;
    }

    const userId = verifyAuthToken(token);

    if (!userId) {
      res.status(401).json({
        message: "Please sign in to view your orders",
      });
      return;
    }

    const orders = await orderService.getUserOrders(userId);

    res.status(200).json({ orders });
  } catch (error) {
    console.error("GET ORDERS ERROR:", error);

    res.status(500).json({
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

router.post("/api/orders/:id/returns", async (req, res) => {
  const token = req.cookies?.authToken;
  const userId = typeof token === "string" ? verifyAuthToken(token) : null;
  if (!userId) {
    res.status(401).json({ message: "Sign in to request a return" });
    return;
  }
  const id = Number(req.params.id),
    reason = req.body?.reason;
  if (!Number.isSafeInteger(id) || id < 1 || typeof reason !== "string" || !reason.trim() || reason.length > 1000) {
    res.status(400).json({ message: "Invalid return request" });
    return;
  }
  try {
    res.status(201).json(await createReturnRequest(id, reason.trim(), userId));
  } catch (error) {
    if (error instanceof ReturnConflict) {
      res.status(error.message === "Order not found" ? 404 : 409).json({ message: error.message });
      return;
    }
    console.error("Return error", error);
    res.status(500).json({ message: "Could not create return" });
  }
});
