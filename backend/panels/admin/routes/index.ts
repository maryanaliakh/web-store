import express from "express";

import { admin } from "../middleware/admin";

import { router as authRouter } from "./auth";
import { router as dashboardRouter } from "./dashboard";
import { router as productRouter } from "./product";
import { router as categoryRouter } from "./category";
import { router as subcategoryRouter } from "./subcategory";
import { router as collectionRouter } from "./collection";
import { router as orderRouter } from "./order";
import { router as customerRouter } from "./customer";
import { router as discountRouter } from "./discount";
import { router as settingsRouter } from "./settings";

import { router as operationsRouter } from "./operations";

const routers = [
  operationsRouter,
  authRouter,
  dashboardRouter,
  productRouter,
  categoryRouter,
  subcategoryRouter,
  collectionRouter,
  orderRouter,
  customerRouter,
  discountRouter,
  settingsRouter,
];

export default function adminRoutes() {
  const app = express.Router();

  app.use(admin);

  routers.forEach((router) => {
    app.use("/", router);
  });

  return app;
}
