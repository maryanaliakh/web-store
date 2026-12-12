import express from "express";
import { requireActiveCustomer } from "../../shared/requireActiveCustomer";
import { router as productRouter } from "./product";
import { router as collectionRouter } from "./collection";
import { router as categoryRouter } from "./category";
import { router as discountRouter } from "./discount";
import { router as userRouter } from "../../../routes/auth";
import { router as orderRouter } from "./order";
import { router as shippingRouter } from "./shipping";
import { router as paymentRouter } from "./payment";
import { router as addressRouter } from "./address";

import { router as contentRouter } from "./content";
const routers = [
  contentRouter,
  productRouter,
  collectionRouter,
  categoryRouter,
  discountRouter,
  userRouter,
  orderRouter,
  shippingRouter,
  paymentRouter,
  addressRouter,
];

export default function () {
  const app = express.Router();

  app.use("/api/addresses", requireActiveCustomer);
  app.use("/api/orders", (req, res, next) => {
    // Guest checkout is intentionally supported, but a blocked account may not
    // continue using its existing authenticated session.
    if (req.method === "POST" && req.path === "/" && !req.cookies?.authToken) return next();
    return requireActiveCustomer(req, res, next);
  });

  routers.forEach((router) => {
    app.use("/", router);
  });

  return app;
}
