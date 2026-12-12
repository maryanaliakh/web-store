import { Router } from "express";
import { CollectionHasProductsError, CollectionNotFoundError } from "../queries/collection";
import type { Response } from "express";
import * as collectionService from "../services/collection";
import type { CreateCollectionInput, UpdateCollectionInput } from "../types/collection";
import { imageUploadHandler } from "../helpers/image";
import { parseId } from "../helpers/route";
import { handleRouteError } from "../helpers/error";

export const router = Router();

const handleError = (res: Response, error: unknown) =>
  handleRouteError(res, error, collectionService.CollectionValidationError, "Collection");

router.get("/collections", async (_req, res) => {
  try {
    res.status(200).json(await collectionService.getCollections());
  } catch (error) {
    handleError(res, error);
  }
});

router.get("/collections/products", async (_req, res) => {
  try {
    res.status(200).json(await collectionService.getCollectionProducts());
  } catch (error) {
    handleError(res, error);
  }
});

router.get("/collections/:id", async (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    res.status(400).json({ message: "Invalid collection ID" });
    return;
  }

  try {
    const collection = await collectionService.getCollectionById(id);

    if (!collection) {
      res.status(404).json({ message: "Collection not found" });
      return;
    }

    res.status(200).json(collection);
  } catch (error) {
    handleError(res, error);
  }
});

router.post("/collections", async (req, res) => {
  try {
    const collection = await collectionService.createCollection(req.body as CreateCollectionInput);

    res.status(201).json(collection);
  } catch (error) {
    handleError(res, error);
  }
});

router.patch("/collections/reorder", async (req, res) => {
  try {
    const result = await collectionService.reorderCollections(req.body?.ids);
    res.status(200).json(result);
  } catch (error) {
    handleError(res, error);
  }
});

router.patch("/collections/:id", async (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    res.status(400).json({ message: "Invalid collection ID" });
    return;
  }

  try {
    const collection = await collectionService.updateCollection(id, req.body as UpdateCollectionInput);

    res.status(200).json(collection);
  } catch (error) {
    handleError(res, error);
  }
});

router.patch("/collections/:id/visibility", async (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    res.status(400).json({ message: "Invalid collection ID" });
    return;
  }

  try {
    const collection = await collectionService.updateCollection(id, { is_active: req.body?.is_active });

    res.status(200).json(collection);
  } catch (error) {
    handleError(res, error);
  }
});

router.post("/collections/:id/products", async (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    res.status(400).json({ message: "Invalid collection ID" });
    return;
  }

  try {
    const result = await collectionService.addProducts(id, req.body?.productIds);
    res.status(200).json(result);
  } catch (error) {
    handleError(res, error);
  }
});

router.post("/collections/:id/products/remove", async (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    res.status(400).json({ message: "Invalid collection ID" });
    return;
  }

  try {
    const result = await collectionService.removeProducts(id, req.body?.productIds);
    res.status(200).json(result);
  } catch (error) {
    handleError(res, error);
  }
});

router.post("/collections/upload-image", ...imageUploadHandler("collections"));
router.delete("/collections/:id", async (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    res.status(400).json({ message: "Invalid collection ID" });
    return;
  }

  try {
    res.status(200).json(await collectionService.deleteCollection(id));
  } catch (error) {
    if (error instanceof CollectionNotFoundError) {
      res.status(404).json({ message: error.message });
      return;
    }

    if (error instanceof CollectionHasProductsError) {
      res.status(409).json({ message: error.message });
      return;
    }

    handleError(res, error);
  }
});
