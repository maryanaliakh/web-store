import { prisma } from "../index";
import bcrypt from "bcryptjs";
import "dotenv/config";

const email = "admin@example.com";
const password = "DemoAdmin123";

async function main() {
  const url = new URL(process.env.DATABASE_URL ?? "");
  if (process.env.NODE_ENV === "production" || !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) || url.pathname !== "/webstore_demo") {
    throw new Error("Use a separate local PostgreSQL database named webstore_demo.");
  }
  const hash = await bcrypt.hash(password, 12);
  await prisma.$transaction(async (tx) => {
    const [database] = await tx.$queryRaw<{ name: string }[]>`SELECT current_database() AS name`;
    if (database?.name !== "webstore_demo") throw new Error("Unexpected database.");
    if (await tx.users.count() || await tx.products.count() || await tx.orders.count() || await tx.categories.count() || await tx.collections.count() || await tx.discounts.count()) {
      throw new Error("Demo seed requires an empty catalog and no existing users or orders. Nothing was changed.");
    }
    // Owners use role=admin without an admin_staff restriction record.
    await tx.users.create({ data: { name: "Demo Admin", email, password: hash, role: "admin", terms_accepted: true, terms_accepted_at: new Date() } });
    const customer = await tx.users.create({ data: { name: "Demo Customer", email: "customer@example.com", role: "user", terms_accepted: true, terms_accepted_at: new Date() } });
    const women = await tx.genders.upsert({ where: { name: "women" }, create: { name: "women" }, update: {} });
    const men = await tx.genders.upsert({ where: { name: "men" }, create: { name: "men" }, update: {} });
    const tops = await tx.categories.create({ data: { name: "tops", image: "/demo/tops.svg", sort_order: 10 } });
    const trousers = await tx.categories.create({ data: { name: "trousers", image: "/demo/trousers.svg", sort_order: 20 } });
    const shirts = await tx.subcategories.create({ data: { name: "t-shirts", category_id: tops.id } });
    const jeans = await tx.subcategories.create({ data: { name: "jeans", category_id: trousers.id } });
    const collection = await tx.collections.create({ data: { name: "Everyday Essentials", image_1: "/demo/tops.svg", image_2: "/demo/trousers.svg", image_3: "/demo/tops.svg", sort_order: 10 } });
    const now = Date.now();
    const discount = await tx.discounts.create({ data: { name: "Demo Special Price", percentage: 15, start_date: new Date(now - 86400000), end_date: new Date(now + 30 * 86400000) } });
    const items = [
      { name: "Essential Cotton T-Shirt", price: 49.99, category: tops.id, subcategory: shirts.id, gender: women.id, color: "white", image: "tops" },
      { name: "Classic T-Shirt", price: 59.99, category: tops.id, subcategory: shirts.id, gender: men.id, color: "black", image: "tops" },
      { name: "Straight Leg Jeans", price: 129.99, category: trousers.id, subcategory: jeans.id, gender: women.id, color: "blue", image: "trousers" },
      { name: "Relaxed Fit Jeans", price: 149.99, category: trousers.id, subcategory: jeans.id, gender: men.id, color: "blue", image: "trousers" },
    ];
    const products = [];
    for (const [index, item] of items.entries()) {
      products.push(await tx.products.create({ data: {
        name: item.name, subtitle: "Everyday essentials", description: "Sample product for local demonstration.", price: item.price,
        category_id: item.category, subcategory_id: item.subcategory, gender_id: item.gender, collection_id: collection.id,
        discount_id: index === 1 ? discount.id : null, status: "published",
        product_images: { create: { image_url: `/demo/${item.image}.svg`, color: item.color, sort_order: 0 } },
        product_variants: { create: ["s", "m", "l"].map((size, i) => ({ size, color: item.color, stock: [3, 10, 8][i] })) },
      }, include: { product_variants: true } }));
    }
    const shipping = await tx.shipping_options.findFirst({ where: { is_active: true, name: "Standard home delivery" } }) ?? await tx.shipping_options.create({ data: { name: "Standard home delivery", description: "Demo courier delivery", delivery_time: "2–3 business days", price: 6.9 } });
    for (const [index, name] of ["Card", "BLIK"].entries()) await tx.payment_methods.upsert({ where: { name }, update: {}, create: { name, is_active: true, display_order: index } });
    if (!(await tx.return_options.count())) await tx.return_options.create({ data: { name: "Courier return", description: "Demo return method", price: 9.9 } });
    if (!(await tx.return_policy.count())) await tx.return_policy.create({ data: { title: "30-Day Return Policy", description: "Example return policy for the demonstration store." } });
    const product = products[0];
    const variant = product.product_variants[0];
    const shippingPrice = Number(shipping.price);
    await tx.orders.create({ data: {
      user_id: customer.id, customer_name: customer.name, customer_email: customer.email, customer_phone: "000000000",
      status: "pending", subtotal: 49.99, total: (49.99 + shippingPrice).toFixed(2), shipping_price: shippingPrice,
      shipping_option_id: shipping.id, shipping_method: shipping.name, shipping_country: "Poland", shipping_city: "Demo City", shipping_postal_code: "00-000", shipping_street: "Example Street", shipping_building: "1", payment_method: "Card",
      order_items: { create: { variant_id: variant.id, product_name: product.name, color: variant.color, size: variant.size, quantity: 1, price: 49.99 } },
      payments: { create: { method: "Card", status: "pending", transaction_id: null } },
      status_history: { create: { to_status: "pending", note: "Demo order" } },
    } });
    await tx.product_variants.update({ where: { id: variant.id }, data: { stock: { decrement: 1 } } });
  });
  console.log("Demo database ready. Sign in with admin@example.com / DemoAdmin123");
}

main().catch((error) => { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
