import { prisma as db } from "../../../db";

export async function getCollections(gender?: "men" | "women") {
  try {
    return await db.collections.findMany({
      where: {
        is_active: true,
        ...(gender
          ? {
              products: {
                some: {
                  status: "published",
                  categories: { is_active: true },
                  OR: [{ subcategory_id: null }, { subcategories: { is_active: true } }],
                  genders: {
                    name: gender,
                  },
                },
              },
            }
          : {}),
      },
      orderBy: [{ sort_order: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        image_1: true,
        image_2: true,
        image_3: true,
      },
    });
  } catch (error) {
    console.error("Error fetching collections:", error);
    throw error;
  }
}

export async function getLatestCollection() {
  try {
    return await db.collections.findFirst({
      where: {
        is_active: true,
        products: {
          some: {
            status: "published",
            categories: { is_active: true },
            OR: [{ subcategory_id: null }, { subcategories: { is_active: true } }],
          },
        },
      },
      orderBy: [{ sort_order: "asc" }, { id: "desc" }],
      select: {
        id: true,
        name: true,
        image_1: true,
        image_2: true,
        image_3: true,
      },
    });
  } catch (error) {
    console.error("Error fetching latest collection:", error);
    throw error;
  }
}
