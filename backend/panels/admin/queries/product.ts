import { prisma as db } from "../../../db";
import { Prisma } from "../../../db/generated/prisma/client";
import { getWhereConstruction } from "../../../helpers/whereConstruction";
import type { CreateProductInput, ProductParams, UpdateProductInput } from "../types/product";

export async function getProducts({ search, categoryId, stock, status, sort, page, limit }: ProductParams) {
  const where: Prisma.productsWhereInput = getWhereConstruction({
    q: search,
  });

  if (categoryId) {
    where.category_id = categoryId;
  }

  if (status) {
    where.status = status;
  }

  if (stock !== "all") {
    const stockGroups = await db.product_variants.groupBy({
      by: ["product_id"],
      _sum: {
        stock: true,
      },
    });

    if (stock === "available") {
      const availableIds = stockGroups.filter((group) => (group._sum.stock ?? 0) > 0).map((group) => group.product_id);

      where.id = {
        in: availableIds,
      };
    }

    if (stock === "low") {
      const lowStockIds = stockGroups
        .filter((group) => {
          const totalStock = group._sum.stock ?? 0;

          return totalStock > 0 && totalStock <= 5;
        })
        .map((group) => group.product_id);

      where.id = {
        in: lowStockIds,
      };
    }

    if (stock === "out") {
      const availableIds = stockGroups.filter((group) => (group._sum.stock ?? 0) > 0).map((group) => group.product_id);

      where.id = {
        notIn: availableIds,
      };
    }
  }

  const orderBy: Prisma.productsOrderByWithRelationInput[] =
    sort === "price-asc"
      ? [{ price: "asc" }, { id: "desc" }]
      : sort === "price-desc"
        ? [{ price: "desc" }, { id: "desc" }]
        : sort === "name-asc"
          ? [{ name: "asc" }, { id: "desc" }]
          : sort === "name-desc"
            ? [{ name: "desc" }, { id: "desc" }]
            : [{ id: "desc" }];

  const [total, products] = await Promise.all([
    db.products.count({
      where,
    }),

    db.products.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy,
      include: {
        categories: {
          select: {
            id: true,
            name: true,
          },
        },

        product_images: {
          take: 1,
          orderBy: [{ sort_order: "asc" }, { id: "asc" }],
          select: {
            image_url: true,
          },
        },

        product_variants: {
          select: {
            stock: true,
          },
        },
      },
    }),
  ]);

  return {
    products: products.map((product) => ({
      id: product.id,
      name: product.name,
      subtitle: product.subtitle,
      price: Number(product.price),
      category: product.categories.name,
      categoryId: product.categories.id,
      image: product.product_images[0]?.image_url ?? null,
      stock: product.product_variants.reduce((sum, variant) => sum + variant.stock, 0),
      status: product.status,
    })),

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getProductCategories() {
  return db.categories.findMany({
    select: {
      id: true,
      name: true,
    },
    orderBy: {
      name: "asc",
    },
  });
}

export async function createProduct(data: CreateProductInput) {
  return db.$transaction(async (tx) => {
    const product = await tx.products.create({
      data: {
        name: data.name,
        subtitle: data.subtitle ?? null,
        price: data.price,
        category_id: data.category_id,
        subcategory_id: data.subcategory_id ?? null,
        collection_id: data.collection_id ?? null,
        discount_id: data.discount_id ?? null,
        gender_id: data.gender_id ?? null,
        description: data.description ?? null,
        material: data.material ?? null,
        care: data.care ?? null,
        origin: data.origin ?? null,
        status: data.status ?? "draft",
      },
    });

    if (data.images.length > 0) {
      await tx.product_images.createMany({
        data: data.images.map((image, index) => ({
          product_id: product.id,
          image_url: image.image_url,
          color: image.color ?? null,
          sort_order: index,
        })),
      });
    }

    if (data.variants.length > 0) {
      await tx.product_variants.createMany({
        data: data.variants.map((variant) => ({
          product_id: product.id,
          size: variant.size,
          color: variant.color,
          stock: variant.stock,
        })),
      });
    }

    return tx.products.findUniqueOrThrow({
      where: {
        id: product.id,
      },
      include: {
        categories: true,
        subcategories: true,
        collections: true,
        product_images: {
          orderBy: [{ sort_order: "asc" }, { id: "asc" }],
        },
        product_variants: true,
      },
    });
  });
}

export async function getProductById(id: number) {
  const product = await db.products.findUnique({
    where: {
      id,
    },
    include: {
      categories: {
        select: {
          id: true,
          name: true,
        },
      },
      subcategories: {
        select: {
          id: true,
          name: true,
        },
      },
      collections: {
        select: {
          id: true,
          name: true,
        },
      },
      genders: {
        select: {
          id: true,
          name: true,
        },
      },
      discounts: {
        select: {
          id: true,
          name: true,
        },
      },
      product_images: {
        orderBy: [{ sort_order: "asc" }, { id: "asc" }],
        select: {
          id: true,
          image_url: true,
          color: true,
          sort_order: true,
        },
      },
      product_variants: {
        orderBy: {
          id: "asc",
        },
        select: {
          id: true,
          size: true,
          color: true,
          stock: true,
        },
      },
    },
  });

  if (!product) {
    return null;
  }

  return {
    id: product.id,
    name: product.name,
    subtitle: product.subtitle,
    price: Number(product.price),
    description: product.description,
    material: product.material,
    care: product.care,
    origin: product.origin,

    categoryId: product.category_id,
    category: product.categories,

    subcategoryId: product.subcategory_id,
    subcategory: product.subcategories,

    collectionId: product.collection_id,
    collection: product.collections,

    genderId: product.gender_id,
    gender: product.genders,

    discountId: product.discount_id,
    discount: product.discounts,

    status: product.status,

    images: product.product_images.map((image) => ({
      id: image.id,
      image_url: image.image_url,
      color: image.color,
      sort_order: image.sort_order,
    })),

    variants: product.product_variants.map((variant) => ({
      id: variant.id,
      size: variant.size,
      color: variant.color,
      stock: variant.stock,
    })),

    stock: product.product_variants.reduce((total, variant) => total + variant.stock, 0),
  };
}

export class ProductRelationError extends Error {}

export async function updateProduct(id: number, data: UpdateProductInput) {
  return db.$transaction(async (tx) => {
    const existing = await tx.products.findUniqueOrThrow({
      where: { id },
      include: {
        product_images: true,
        product_variants: true,
      },
    });

    if (data.images !== undefined) {
      const existingImageIds = new Set(existing.product_images.map((image) => image.id));

      for (const image of data.images) {
        if (image.id !== undefined && !existingImageIds.has(image.id)) {
          throw new ProductRelationError("Image does not belong to this product");
        }
      }
    }

    if (data.variants !== undefined) {
      const existingVariantIds = new Set(existing.product_variants.map((variant) => variant.id));

      for (const variant of data.variants) {
        if (variant.id !== undefined && !existingVariantIds.has(variant.id)) {
          throw new ProductRelationError("Variant does not belong to this product");
        }
      }
    }

    await tx.products.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.subtitle !== undefined && { subtitle: data.subtitle }),
        ...(data.price !== undefined && { price: data.price }),
        ...(data.category_id !== undefined && { category_id: data.category_id }),
        ...(data.subcategory_id !== undefined && { subcategory_id: data.subcategory_id }),
        ...(data.collection_id !== undefined && { collection_id: data.collection_id }),
        ...(data.discount_id !== undefined && { discount_id: data.discount_id }),
        ...(data.gender_id !== undefined && { gender_id: data.gender_id }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.material !== undefined && { material: data.material }),
        ...(data.care !== undefined && { care: data.care }),
        ...(data.origin !== undefined && { origin: data.origin }),
        ...(data.status !== undefined && { status: data.status }),
      },
    });

    if (data.images !== undefined) {
      for (const [index, image] of data.images.entries()) {
        if (image.id !== undefined) {
          await tx.product_images.update({
            where: { id: image.id },
            data: {
              image_url: image.image_url,
              color: image.color ?? null,
              sort_order: index,
            },
          });
        } else {
          await tx.product_images.create({
            data: {
              product_id: id,
              image_url: image.image_url,
              color: image.color ?? null,
              sort_order: index,
            },
          });
        }
      }
    }

    if (data.variants !== undefined) {
      for (const variant of data.variants) {
        if (variant.id !== undefined) {
          await tx.product_variants.update({
            where: { id: variant.id },
            data: {
              size: variant.size,
              color: variant.color,
              stock: variant.stock,
            },
          });
        } else {
          await tx.product_variants.create({
            data: {
              product_id: id,
              size: variant.size,
              color: variant.color,
              stock: variant.stock,
            },
          });
        }
      }
    }

    return tx.products.findUniqueOrThrow({
      where: { id },
      include: {
        categories: true,
        subcategories: true,
        collections: true,
        product_images: {
          orderBy: [{ sort_order: "asc" }, { id: "asc" }],
        },
        product_variants: {
          orderBy: { id: "asc" },
        },
      },
    });
  });
}

export async function deleteProductImage(productId: number, imageId: number) {
  const result = await db.product_images.deleteMany({
    where: {
      id: imageId,
      product_id: productId,
    },
  });

  return result.count > 0;
}

export async function deleteProductVariant(productId: number, variantId: number) {
  const variant = await db.product_variants.findFirst({
    where: {
      id: variantId,
      product_id: productId,
    },
    select: {
      id: true,
      _count: {
        select: {
          order_items: true,
          cart_items: true,
        },
      },
    },
  });

  if (!variant) {
    return "not_found" as const;
  }

  if (variant._count.order_items > 0) {
    return "has_orders" as const;
  }

  if (variant._count.cart_items > 0) {
    return "in_cart" as const;
  }

  const result = await db.product_variants.deleteMany({
    where: {
      id: variantId,
      product_id: productId,
      order_items: {
        none: {},
      },
      cart_items: {
        none: {},
      },
    },
  });

  return result.count > 0 ? ("deleted" as const) : ("conflict" as const);
}

export async function getProductOptions() {
  const [categories, subcategories, genders, collections, discounts] = await Promise.all([
    db.categories.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),

    db.subcategories.findMany({
      select: { id: true, name: true, category_id: true },
      orderBy: { name: "asc" },
    }),

    db.genders.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),

    db.collections.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),

    db.discounts.findMany({
      select: {
        id: true,
        name: true,
        percentage: true,
        start_date: true,
        end_date: true,
      },
      orderBy: { name: "asc" },
    }),
  ]);

  return {
    categories,
    subcategories,
    genders,
    collections,
    discounts: discounts.map((discount) => ({
      id: discount.id,
      name: discount.name,
      percentage: Number(discount.percentage),
      start_date: discount.start_date,
      end_date: discount.end_date,
    })),
  };
}

export async function updateProductsStatus(ids: number[], status: "draft" | "published" | "archived") {
  const result = await db.products.updateMany({
    where: {
      id: { in: ids },
    },
    data: {
      status,
    },
  });

  return result.count;
}

export async function deleteProducts(ids: number[]) {
  const result = await db.products.deleteMany({
    where: {
      id: { in: ids },
    },
  });

  return result.count;
}
