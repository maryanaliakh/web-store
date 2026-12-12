import { Router } from "express";
import { prisma as db } from "../../../db";
export const router = Router();
router.get("/api/content", async (_req, res) => {
  try {
    res.json(
      await db.$queryRaw`SELECT id,kind,slug,title,body,image_url,link_url,enabled,sort_order,seo_title,seo_description FROM shop_content WHERE enabled=true AND NOT (kind='block' AND slug='newsletter') ORDER BY sort_order,id`
    );
  } catch (error) {
    console.error("Content error", error);
    res.status(500).json({ message: "Could not load content" });
  }
});

router.get("/api/store-settings", async (_req, res) => {
  try {
    const [settings] = await db.$queryRaw<
      object[]
    >`SELECT store_name,support_email,support_phone,currency,announcement,maintenance_mode FROM store_settings WHERE id=1`;
    if (!settings) {
      res.status(404).json({ message: "Store settings missing" });
      return;
    }
    res.json(settings);
  } catch (error) {
    console.error("Public settings error", error);
    res.status(500).json({ message: "Store settings unavailable" });
  }
});
