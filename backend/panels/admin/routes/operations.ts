import { Router } from "express";
import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma as db } from "../../../db";
import { imageUploadHandler } from "../helpers/image";

export const router = Router();
class Invalid extends Error {}
const text = (value: unknown, max: number, required = true) => {
  if (typeof value !== "string" || value.length > max || (required && !value.trim()))
    throw new Invalid("Invalid text field");
  return value.trim();
};
const integer = (value: unknown, min = 0, max = 2147483647) => {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < min || value > max)
    throw new Invalid("Invalid integer");
  return value;
};
const id = (value: unknown) => integer(Number(value), 1);
const bool = (value: unknown) => {
  if (typeof value !== "boolean") throw new Invalid("Invalid boolean");
  return value;
};
const choice = (value: unknown, allowed: string[]) => {
  const result = text(value, 100);
  if (!allowed.includes(result)) throw new Invalid("Invalid option");
  return result;
};
const url = (value: unknown, image = false) => {
  const result = text(value, 2000, false);
  if (!result) return result;
  if (!image && /^\/(?!\/)[^\\\s]*$/.test(result)) return result;
  try {
    const parsed = new URL(result);
    if (parsed.protocol === "https:" && !parsed.username && !parsed.password) return result;
  } catch {}
  throw new Invalid("Use an HTTPS URL or internal path");
};
const wrap = (fn: (req: Request, res: Response) => Promise<unknown>) => async (req: Request, res: Response) => {
  try {
    res.json(await fn(req, res));
  } catch (error) {
    if (error instanceof Invalid) {
      res.status(400).json({ message: error.message });
      return;
    }
    if ((error as { code?: string })?.code === "P2002") {
      res.status(409).json({ message: "Record already exists" });
      return;
    }
    if ((error as { code?: string })?.code === "P2025") {
      res.status(404).json({ message: "Record not found" });
      return;
    }
    console.error("Admin operations error", error);
    res.status(500).json({ message: "Operation failed" });
  }
};
router.get(
  "/inventory",
  wrap(async (req) => {
    const search = text(String(req.query.q ?? ""), 200, false);
    const threshold = integer(Number(req.query.threshold ?? 5), 0, 100000);
    const page = integer(Number(req.query.page ?? 1), 1, 100000);
    const low = req.query.low === "true";
    const where = {
      products: { name: { contains: search, mode: "insensitive" as const } },
      ...(low ? { stock: { lte: threshold } } : {}),
    };
    const [rows, total] = await Promise.all([
      db.product_variants.findMany({
        where,
        include: { products: { select: { name: true } } },
        orderBy: { id: "asc" },
        skip: (page - 1) * 50,
        take: 50,
      }),
      db.product_variants.count({ where }),
    ]);
    return { rows, total, page };
  })
);
router.patch(
  "/inventory/:id",
  wrap(async (req, res) => {
    const variantId = id(req.params.id),
      stock = integer(req.body.stock, 0, 1000000),
      expected = integer(req.body.expected, 0),
      reason = text(req.body.reason, 500);
    return db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT set_config('shop.stock_reason', ${reason}, true), set_config('shop.admin_id', ${String(res.locals.admin.id)}, true)`;
      const changed = await tx.product_variants.updateMany({
        where: { id: variantId, stock: expected },
        data: { stock },
      });
      if (changed.count !== 1) throw new Invalid("Stock changed or variant missing. Reload and retry.");
      return tx.product_variants.findUniqueOrThrow({ where: { id: variantId } });
    });
  })
);
router.get(
  "/inventory/history",
  wrap(
    async (req) =>
      db.$queryRaw`SELECT h.*,p.name AS product_name FROM inventory_history h LEFT JOIN products p ON p.id=h.product_id ORDER BY h.id DESC LIMIT 100 OFFSET ${(integer(Number(req.query.page ?? 1), 1, 100000) - 1) * 100}`
  )
);
router.get(
  "/inventory/:id/history",
  wrap(
    async (req) =>
      db.$queryRaw`SELECT * FROM inventory_history WHERE variant_id=${id(req.params.id)} ORDER BY id DESC LIMIT 200`
  )
);
router.get(
  "/fulfillment/payments",
  wrap(async (req) =>
    db.payments.findMany({
      orderBy: { id: "desc" },
      skip: (integer(Number(req.query.page ?? 1), 1, 100000) - 1) * 50,
      take: 50,
      include: { orders: { select: { id: true, total: true, status: true } } },
    })
  )
);
router.get(
  "/fulfillment/returns",
  wrap(async (req) =>
    db.order_return_requests.findMany({
      orderBy: { id: "desc" },
      skip: (integer(Number(req.query.page ?? 1), 1, 100000) - 1) * 50,
      take: 50,
    })
  )
);
router.get(
  "/inventory/:id",
  wrap(async (req) =>
    db.product_variants.findUniqueOrThrow({
      where: { id: id(req.params.id) },
      include: { products: { select: { name: true } } },
    })
  )
);
router.get(
  "/fulfillment/returns/:id",
  wrap(async (req) => db.order_return_requests.findUniqueOrThrow({ where: { id: id(req.params.id) } }))
);

router.get(
  "/content",
  wrap(
    async () =>
      db.$queryRaw`SELECT * FROM shop_content WHERE NOT (kind='block' AND slug='newsletter') ORDER BY kind,sort_order,id`
  )
);
router.post("/content/upload", ...imageUploadHandler("banners"));
router.post(
  "/content",
  wrap(async (req) => {
    const b = req.body;
    const kind = choice(b.kind, ["banner", "block", "page", "footer", "seo"]),
      slug = text(b.slug, 100),
      title = text(b.title, 200, false),
      body = text(b.body, 20000, false),
      image = url(b.image_url, true),
      link = url(b.link_url),
      enabled = bool(b.enabled),
      sort = integer(b.sort_order, 0, 100000);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Invalid("Invalid slug");
    if (kind === "block" && !["collections", "categories", "products"].includes(slug))
      throw new Invalid("Unknown block");
    if (
      kind === "seo" &&
      !["home", "products", "favorites", "cart", "checkout", "account", "order-success"].includes(slug)
    )
      throw new Invalid("Unknown SEO page");
    const seoTitle = text(b.seo_title ?? "", 200, false),
      seoDescription = text(b.seo_description ?? "", 320, false);
    return db.$queryRaw`INSERT INTO shop_content(kind,slug,title,body,image_url,link_url,enabled,sort_order,seo_title,seo_description) VALUES(${kind},${slug},${title},${body},${image},${link},${enabled},${sort},${seoTitle},${seoDescription}) ON CONFLICT(kind,slug) DO UPDATE SET title=EXCLUDED.title,body=EXCLUDED.body,image_url=EXCLUDED.image_url,link_url=EXCLUDED.link_url,enabled=EXCLUDED.enabled,sort_order=EXCLUDED.sort_order,seo_title=EXCLUDED.seo_title,seo_description=EXCLUDED.seo_description RETURNING *`;
  })
);
router.delete(
  "/content/:id",
  wrap(async (req) => {
    await db.$executeRaw`DELETE FROM shop_content WHERE id=${id(req.params.id)} AND kind NOT IN ('block','seo')`;
    return { ok: true };
  })
);
router.get(
  "/administrators",
  wrap(
    async () =>
      db.$queryRaw`SELECT u.id,u.name,u.email,COALESCE(s.permission,'owner') AS permission,COALESCE(s.enabled,true) AS enabled FROM users u LEFT JOIN admin_staff s ON s.user_id=u.id WHERE u.role='admin' ORDER BY u.id`
  )
);
router.post(
  "/administrators",
  wrap(async (req) => {
    const name = text(req.body.name, 100),
      email = text(req.body.email, 255).toLowerCase(),
      password = text(req.body.password, 72),
      permission = choice(req.body.permission, ["catalog", "fulfillment", "content"]);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12 || Buffer.byteLength(password) > 72)
      throw new Invalid("Valid email and password of at least 12 characters required");
    const hash = await bcrypt.hash(password, 12);
    return db.$transaction(async (tx) => {
      const user = await tx.users.create({
        data: { name, email, password: hash, role: "admin" },
        select: { id: true, name: true, email: true },
      });
      await tx.$executeRaw`INSERT INTO admin_staff(user_id,permission) VALUES(${user.id},${permission})`;
      return user;
    });
  })
);
router.patch(
  "/administrators/:id",
  wrap(async (req) => {
    const userId = id(req.params.id),
      permission = choice(req.body.permission, ["catalog", "fulfillment", "content"]),
      enabled = bool(req.body.enabled);
    const count =
      await db.$executeRaw`UPDATE admin_staff SET permission=${permission},enabled=${enabled} WHERE user_id=${userId}`;
    if (!count) throw new Invalid("Owner accounts cannot be changed here");
    return { ok: true };
  })
);
router.get(
  "/administrators/audit",
  wrap(
    async (req) =>
      db.$queryRaw`SELECT a.*,u.name FROM admin_audit a LEFT JOIN users u ON u.id=a.admin_id ORDER BY a.id DESC LIMIT 100 OFFSET ${(integer(Number(req.query.page ?? 1), 1, 100000) - 1) * 100}`
  )
);
router.get(
  "/administrators/integrations",
  wrap(async () => ({
    s3: Boolean(process.env.S3_BUCKET && process.env.S3_PUBLIC_BASE_URL),
    email: Boolean(process.env.EMAIL_USER && process.env.EMAIL_APP_PASSWORD),
    database: Boolean(process.env.DATABASE_URL),
  }))
);
router.get(
  "/administrators/notifications",
  wrap(
    async () =>
      (
        await db.$queryRaw<
          object[]
        >`SELECT order_confirmation,status_notification FROM shop_notification_settings WHERE id=1`
      )[0]
  )
);
router.put(
  "/administrators/notifications",
  wrap(async (req) => {
    await db.$executeRaw`UPDATE shop_notification_settings SET order_confirmation=${bool(req.body.order_confirmation)},status_notification=${bool(req.body.status_notification)} WHERE id=1`;
    return { ok: true };
  })
);
