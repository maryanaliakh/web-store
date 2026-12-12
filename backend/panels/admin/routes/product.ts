import { Router } from "express";
import * as productService from "../services/product";
import * as imageService from "../services/image";
import type { CreateProductInput, ProductFilters } from "../types/product";
import type { UpdateProductInput } from "../types/product";
import { Prisma } from "../../../db/generated/prisma/client";
import { uploadProductImage } from "../middleware/product";

export const router = Router();

router.post("/products", async (req, res) => {
  try {
    const data = req.body as CreateProductInput;

    const product = await productService.createProduct(data);

    res.status(201).json(product);
  } catch (error) {
    if (error instanceof productService.ProductValidationError) {
      res.status(400).json({
        message: error.message,
      });
      return;
    }

    console.error("Create product error:", error);

    res.status(500).json({
      message: "Failed to create product",
    });
  }
});

router.post("/products/upload-image", uploadProductImage.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Image is required",
      });
    }

    const image = await imageService.uploadProductImage(req.file);

    return res.status(201).json(image);
  } catch (error) {
    return res.status(500).json({
      message: error instanceof Error ? error.message : "Failed to upload image",
    });
  }
});

router.get("/products", async (req, res) => {
  try {
    const stock = req.query.stock;
    const sort = req.query.sort;

    const result = await productService.getProducts({
      search:
        typeof req.query.search === "string"
          ? req.query.search
          : typeof req.query.q === "string"
            ? req.query.q
            : undefined,

      categoryId: typeof req.query.categoryId === "string" ? Number(req.query.categoryId) : undefined,

      stock: stock === "available" || stock === "low" || stock === "out" ? stock : "all",

      sort:
        sort === "price-asc" || sort === "price-desc" || sort === "name-asc" || sort === "name-desc" ? sort : "default",

      page: typeof req.query.page === "string" ? Number(req.query.page) : undefined,

      limit: typeof req.query.limit === "string" ? Number(req.query.limit) : undefined,

      status: req.query.status as ProductFilters["status"],
    });

    res.status(200).json(result);
  } catch (error) {
    console.error("Get admin products error:", error);

    res.status(500).json({
      message: "Failed to load products",
    });
  }
});

router.get("/products/categories", async (_req, res) => {
  try {
    const categories = await productService.getProductCategories();

    res.status(200).json(categories);
  } catch (error) {
    console.error("Get admin product categories error:", error);

    res.status(500).json({
      message: "Failed to load categories",
    });
  }
});

router.get("/product/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      res.status(400).json({
        message: "Invalid product ID",
      });
      return;
    }

    const product = await productService.getProductById(id);

    if (!product) {
      res.status(404).json({
        message: "Product not found",
      });
      return;
    }

    res.status(200).json(product);
  } catch (error) {
    console.error("Get admin product error:", error);

    res.status(500).json({
      message: "Failed to load product",
    });
  }
});

router.put("/product/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      res.status(400).json({ message: "Invalid product ID" });
      return;
    }

    const product = await productService.updateProduct(id, req.body as UpdateProductInput);

    res.status(200).json(product);
  } catch (error) {
    if (error instanceof productService.ProductValidationError) {
      res.status(400).json({ message: error.message });
      return;
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        res.status(404).json({ message: "Product not found" });
        return;
      }

      if (error.code === "P2003") {
        res.status(400).json({ message: "Invalid related record" });
        return;
      }
    }

    console.error("Update admin product error:", error);
    res.status(500).json({ message: "Failed to update product" });
  }
});

router.delete("/product/:id/image/:imageId", async (req, res) => {
  try {
    const productId = Number(req.params.id);
    const imageId = Number(req.params.imageId);

    if (!Number.isSafeInteger(productId) || productId <= 0 || !Number.isSafeInteger(imageId) || imageId <= 0) {
      res.status(400).json({
        message: "Invalid product or image ID",
      });
      return;
    }

    const deleted = await productService.deleteProductImage(productId, imageId);

    if (!deleted) {
      res.status(404).json({
        message: "Product image not found",
      });
      return;
    }

    res.status(200).json({
      message: "Product image deleted successfully",
    });
  } catch (error) {
    console.error("Delete product image error:", error);

    res.status(500).json({
      message: "Failed to delete product image",
    });
  }
});

router.delete("/product/:id/variant/:variantId", async (req, res) => {
  try {
    const productId = Number(req.params.id);
    const variantId = Number(req.params.variantId);

    if (!Number.isSafeInteger(productId) || productId <= 0 || !Number.isSafeInteger(variantId) || variantId <= 0) {
      res.status(400).json({
        message: "Invalid product or variant ID",
      });
      return;
    }

    const result = await productService.deleteProductVariant(productId, variantId);

    if (result === "not_found") {
      res.status(404).json({
        message: "Product variant not found",
      });
      return;
    }

    if (result === "has_orders") {
      res.status(409).json({
        message: "Cannot delete a variant used in orders",
      });
      return;
    }

    if (result === "in_cart") {
      res.status(409).json({
        message: "Cannot delete a variant currently in customer carts",
      });
      return;
    }

    if (result === "conflict") {
      res.status(409).json({
        message: "Variant could not be deleted because its references changed",
      });
      return;
    }

    res.status(200).json({
      message: "Product variant deleted successfully",
    });
  } catch (error) {
    console.error("Delete product variant error:", error);

    res.status(500).json({
      message: "Failed to delete product variant",
    });
  }
});

router.get("/products/options", async (_req, res) => {
  try {
    const options = await productService.getProductOptions();

    res.status(200).json(options);
  } catch (error) {
    console.error("Get product form options error:", error);

    res.status(500).json({
      message: "Failed to load product options",
    });
  }
});

router.patch("/product/bulk/status", async (req, res) => {
  try {
    const { ids, status } = req.body;
    const updated = await productService.updateProductsStatus(ids, status);

    res.json({ updated });
  } catch (error) {
    if (error instanceof productService.ProductValidationError) {
      res.status(400).json({ error: error.message });
      return;
    }

    console.error("Bulk status update failed:", error);
    res.status(500).json({ error: "Failed to update products" });
  }
});

router.post("/product/bulk/delete", async (req, res) => {
  try {
    const { ids } = req.body;
    const deleted = await productService.deleteProducts(ids);

    res.json({ deleted });
  } catch (error) {
    if (error instanceof productService.ProductValidationError) {
      res.status(400).json({ error: error.message });
      return;
    }

    console.error("Bulk delete failed:", error);
    res.status(500).json({ error: "Failed to delete products" });
  }
});
