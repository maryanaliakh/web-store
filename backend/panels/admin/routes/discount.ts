import { Router } from "express";
import type { Response } from "express";
import * as discountService from "../services/discount";
import { DiscountNotFoundError, DiscountProductsError } from "../queries/discount";
import { parseId } from "../helpers/route";
import { handleRouteError } from "../helpers/error";

export const router = Router();

const handleError = (res: Response, error: unknown) => {
  if (error instanceof DiscountNotFoundError) {
    res.status(404).json({ message: error.message });
    return;
  }
  if (error instanceof DiscountProductsError) {
    res.status(409).json({ message: error.message });
    return;
  }
  handleRouteError(res, error, discountService.DiscountValidationError, "Discount");
};

router.get("/discounts", async (_req, res) => {
  try {
    res.status(200).json(await discountService.getDiscounts());
  } catch (error) {
    handleError(res, error);
  }
});

router.get("/discounts/products", async (_req, res) => {
  try {
    res.status(200).json(await discountService.getDiscountProducts());
  } catch (error) {
    handleError(res, error);
  }
});

router.post("/discounts", async (req, res) => {
  try {
    res.status(201).json(await discountService.createDiscount(req.body));
  } catch (error) {
    handleError(res, error);
  }
});

router.put("/discounts/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ message: "Invalid discount ID" });
    return;
  }
  try {
    res.status(200).json(await discountService.updateDiscount(id, req.body));
  } catch (error) {
    handleError(res, error);
  }
});

router.delete("/discounts/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ message: "Invalid discount ID" });
    return;
  }
  try {
    res.status(200).json(await discountService.deleteDiscount(id));
  } catch (error) {
    handleError(res, error);
  }
});
