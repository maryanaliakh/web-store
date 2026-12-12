import { Router } from "express";
import * as categoryService from "../services/category";
import { CategoryNotFoundError, CategoryHasRelationsError } from "../queries/category";
import { parseId } from "../helpers/route";
import { handleRouteError } from "../helpers/error";
import { imageUploadHandler } from "../helpers/image";
import type { CreateCategoryInput, UpdateCategoryInput, ReorderCategoriesInput } from "../types/category";
import type { Response } from "express";

export const router = Router();

const handleError = (res: Response, error: unknown) =>
  handleRouteError(res, error, categoryService.CategoryValidationError, "Category");

router.get("/categories", async (_req, res) => {
  try {
    const categories = await categoryService.getCategories();
    res.status(200).json(categories);
  } catch (error) {
    handleError(res, error);
  }
});

router.get("/categories/:id", async (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    res.status(400).json({ message: "Invalid category ID" });
    return;
  }

  try {
    const category = await categoryService.getCategoryById(id);

    if (!category) {
      res.status(404).json({ message: "Category not found" });
      return;
    }

    res.status(200).json(category);
  } catch (error) {
    handleError(res, error);
  }
});

router.post("/categories", async (req, res) => {
  try {
    const category = await categoryService.createCategory(req.body as CreateCategoryInput);

    res.status(201).json(category);
  } catch (error) {
    handleError(res, error);
  }
});

router.patch("/categories/reorder", async (req, res) => {
  try {
    const { ids } = (req.body ?? {}) as ReorderCategoriesInput;
    const result = await categoryService.reorderCategories(ids);

    res.status(200).json(result);
  } catch (error) {
    handleError(res, error);
  }
});

router.patch("/categories/:id/visibility", async (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    res.status(400).json({ message: "Invalid category ID" });
    return;
  }

  try {
    const category = await categoryService.updateCategoryVisibility(id, req.body?.is_active);

    res.status(200).json(category);
  } catch (error) {
    handleError(res, error);
  }
});

router.patch("/categories/:id", async (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    res.status(400).json({ message: "Invalid category ID" });
    return;
  }

  try {
    const category = await categoryService.updateCategory(id, req.body as UpdateCategoryInput);

    res.status(200).json(category);
  } catch (error) {
    handleError(res, error);
  }
});

router.post("/categories/upload-image", ...imageUploadHandler("categories"));

router.delete("/categories/:id", async (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    res.status(400).json({ error: "Invalid category ID" });
    return;
  }

  try {
    await categoryService.deleteCategory(id);

    res.status(200).json({
      deleted: true,
    });
  } catch (error) {
    if (error instanceof CategoryNotFoundError) {
      res.status(404).json({ error: error.message });
      return;
    }

    if (error instanceof CategoryHasRelationsError) {
      res.status(409).json({ error: error.message });
      return;
    }

    handleError(res, error);
  }
});
