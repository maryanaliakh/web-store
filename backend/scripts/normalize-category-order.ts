import { prisma as db } from "../db";

async function normalizeCategoryOrder() {
  await db.$transaction(async (tx) => {
    const categories = await tx.categories.findMany({
      select: { id: true },
      orderBy: [{ sort_order: "asc" }, { id: "asc" }],
    });

    for (const [index, category] of categories.entries()) {
      await tx.categories.update({
        where: { id: category.id },
        data: { sort_order: index },
      });
    }

    console.log(`Updated ${categories.length} categories`);
  });
}

normalizeCategoryOrder()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
