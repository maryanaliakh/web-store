import { Router } from "express";
import type { Response } from "express";
import { Prisma } from "../../../db/generated/prisma/client";
import * as subcategoryService from "../services/subcategory";
import type { CreateSubcategoryInput, UpdateSubcategoryInput, ReorderSubcategoriesInput } from "../types/subcategory";
import { parseId } from "../helpers/route";
import { handleRouteError } from "../helpers/error";
import { SubcategoryHasProductsError, SubcategoryNotFoundError } from "../queries/subcategory";

export const router = Router();

const handleError = (res: Response, error: unknown) =>
  handleRouteError(res, error, subcategoryService.SubcategoryValidationError, "Subcategory");

router.get("/subcategories", async (req, res) => {
  const raw = req.query.categoryId;

  const categoryId = raw === undefined ? undefined : parseId(raw);

  if (categoryId === null) {
    res.status(400).json({ message: "Invalid category ID" });
    return;
  }

  try {
    const subcategories = await subcategoryService.getSubcategories(categoryId);
    res.status(200).json(subcategories);
  } catch (error) {
    handleError(res, error);
  }
});

router.get("/subcategories/:id", async (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    res.status(400).json({ message: "Invalid subcategory ID" });
    return;
  }

  try {
    const subcategory = await subcategoryService.getSubcategoryById(id);

    if (!subcategory) {
      res.status(404).json({ message: "Subcategory not found" });
      return;
    }

    res.status(200).json(subcategory);
  } catch (error) {
    handleError(res, error);
  }
});

router.post("/subcategories", async (req, res) => {
  try {
    const subcategory = await subcategoryService.createSubcategory(req.body as CreateSubcategoryInput);

    res.status(201).json(subcategory);
  } catch (error) {
    handleError(res, error);
  }
});

router.patch("/subcategories/reorder", async (req, res) => {
  const { categoryId, ids } = req.body ?? {};

  if (!Number.isSafeInteger(categoryId) || categoryId <= 0) {
    res.status(400).json({
      message: "Invalid category ID",
    });
    return;
  }

  if (!Array.isArray(ids)) {
    res.status(400).json({
      message: "Invalid subcategory IDs",
    });
    return;
  }

  try {
    const result = await subcategoryService.reorderSubcategories(categoryId, ids);

    res.status(200).json(result);
  } catch (error) {
    handleError(res, error);
  }
});

router.patch("/subcategories/:id/visibility", async (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    res.status(400).json({ message: "Invalid subcategory ID" });
    return;
  }

  try {
    const subcategory = await subcategoryService.updateSubcategoryVisibility(id, req.body?.is_active);

    res.status(200).json(subcategory);
  } catch (error) {
    handleError(res, error);
  }
});

router.patch("/subcategories/:id", async (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    res.status(400).json({ message: "Invalid subcategory ID" });
    return;
  }

  try {
    const subcategory = await subcategoryService.updateSubcategory(id, req.body as UpdateSubcategoryInput);

    res.status(200).json(subcategory);
  } catch (error) {
    handleError(res, error);
  }
});

router.delete("/subcategories/:id", async (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    res.status(400).json({ error: "Invalid subcategory ID" });
    return;
  }

  try {
    await subcategoryService.deleteSubcategory(id);
    res.status(200).json({ deleted: true });
  } catch (error) {
    if (error instanceof SubcategoryNotFoundError) {
      res.status(404).json({ error: error.message });
      return;
    }

    if (error instanceof SubcategoryHasProductsError) {
      res.status(409).json({ error: error.message });
      return;
    }

    handleError(res, error);
  }
});
