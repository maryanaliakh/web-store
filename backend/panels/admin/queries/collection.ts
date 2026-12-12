import { prisma as db } from "../../../db";
import type { CreateCollectionInput, UpdateCollectionInput } from "../types/collection";

export class CollectionProductsError extends Error {}

export async function getCollections() {
  return db.collections.findMany({
    orderBy: [{ sort_order: "asc" }, { id: "asc" }],
    include: {
      _count: {
        select: { products: true },
      },
    },
  });
}

export async function getCollectionById(id: number) {
  return db.collections.findUnique({
    where: { id },
    include: {
      products: {
        orderBy: { id: "desc" },
        select: {
          id: true,
          name: true,
          price: true,
          status: true,
        },
      },
      _count: {
        select: { products: true },
      },
    },
  });
}

export async function getCollectionProducts() {
  return db.products.findMany({
    select: { id: true, name: true, price: true, collection_id: true },
    orderBy: { id: "desc" },
  });
}

async function syncProducts(tx: Pick<typeof db, "products">, id: number, ids: number[]) {
  const products = await tx.products.findMany({
    where: { id: { in: ids } },
    select: { id: true, collection_id: true },
  });
  if (products.length !== ids.length || products.some((p) => p.collection_id !== null && p.collection_id !== id)) {
    throw new CollectionProductsError(
      "Some products do not exist or belong to another collection. Refresh and try again."
    );
  }
  await tx.products.updateMany({
    where: { collection_id: id, id: { notIn: ids } },
    data: { collection_id: null },
  });
  await tx.products.updateMany({
    where: { id: { in: ids }, collection_id: null },
    data: { collection_id: id },
  });
}

export async function createCollection(data: CreateCollectionInput) {
  const { product_ids, ...fields } = data;
  return db.$transaction(
    async (tx) => {
      const maxOrder = await tx.collections.aggregate({ _max: { sort_order: true } });
      const collection = await tx.collections.create({
        data: {
          ...fields,
          sort_order: fields.sort_order ?? (maxOrder._max.sort_order ?? -1) + 1,
        },
      });
      if (product_ids !== undefined) await syncProducts(tx, collection.id, product_ids);
      return collection;
    },
    { isolationLevel: "Serializable" }
  );
}

export async function updateCollection(id: number, data: UpdateCollectionInput) {
  const { product_ids, ...fields } = data;
  return db.$transaction(
    async (tx) => {
      const collection = await tx.collections.update({ where: { id }, data: fields });
      if (product_ids !== undefined) await syncProducts(tx, id, product_ids);
      return collection;
    },
    { isolationLevel: "Serializable" }
  );
}

export async function reorderCollections(ids: number[]) {
  return db.$transaction(async (tx) => {
    const existing = await tx.collections.findMany({
      select: { id: true },
    });

    const existingIds = new Set(existing.map((item) => item.id));

    if (existing.length !== ids.length || ids.some((id) => !existingIds.has(id))) {
      throw new CollectionProductsError("Collection list has changed. Refresh and try again.");
    }

    for (const [index, id] of ids.entries()) {
      await tx.collections.update({
        where: { id },
        data: { sort_order: index },
      });
    }

    return { updated: ids.length };
  });
}

export async function addProducts(collectionId: number, productIds: number[]) {
  return db.$transaction(
    async (tx) => {
      await tx.collections.findUniqueOrThrow({
        where: { id: collectionId },
      });

      const products = await tx.products.findMany({
        where: { id: { in: productIds } },
        select: { id: true, collection_id: true },
      });

      if (products.length !== productIds.length) {
        throw new CollectionProductsError("Some products do not exist");
      }

      if (products.some((product) => product.collection_id !== null && product.collection_id !== collectionId)) {
        throw new CollectionProductsError("Some products already belong to another collection");
      }

      const result = await tx.products.updateMany({
        where: {
          id: { in: productIds },
          collection_id: null,
        },
        data: { collection_id: collectionId },
      });

      const alreadyAssigned = products.filter((product) => product.collection_id === collectionId).length;

      return { updated: result.count, alreadyAssigned };
    },
    { isolationLevel: "Serializable" }
  );
}

export async function removeProducts(collectionId: number, productIds: number[]) {
  return db.$transaction(async (tx) => {
    await tx.collections.findUniqueOrThrow({
      where: { id: collectionId },
    });

    const result = await tx.products.updateMany({
      where: {
        id: { in: productIds },
        collection_id: collectionId,
      },
      data: { collection_id: null },
    });

    return { updated: result.count };
  });
}

export class CollectionNotFoundError extends Error {
  constructor() {
    super("Collection not found");
  }
}

export class CollectionHasProductsError extends Error {
  constructor() {
    super("Cannot delete a collection containing products.");
  }
}

export async function deleteCollection(id: number) {
  return db.$transaction(async (tx) => {
    const collection = await tx.collections.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!collection) throw new CollectionNotFoundError();

    const productsCount = await tx.products.count({
      where: { collection_id: id },
    });

    if (productsCount > 0) throw new CollectionHasProductsError();

    await tx.collections.delete({ where: { id } });
    return { deleted: true };
  });
}
