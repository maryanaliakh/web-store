import { prisma as db } from "../../../db";

export async function getCategories(gender?: "men" | "women") {
  try {
    return await db.categories.findMany({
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
        image: true,
      },
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw error;
  }
}
