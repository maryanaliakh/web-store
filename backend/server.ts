import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import clientRoutes from "./panels/client/routes";
import adminRoutes from "./panels/admin/routes";

import authConfig from "./clients/auth";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/auth", authConfig);
app.use("/api/admin", adminRoutes());
app.use(clientRoutes());

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
