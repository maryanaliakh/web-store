import { Router } from "express";
import type { Response } from "express";
import * as settingsService from "../services/settings";
import { SettingsNotFoundError } from "../queries/settings";
import { parseId } from "../helpers/route";
import { handleRouteError } from "../helpers/error";

export const router = Router();

const handleError = (res: Response, error: unknown) => {
  if (error instanceof SettingsNotFoundError) {
    res.status(404).json({ message: error.message });
    return;
  }
  handleRouteError(res, error, settingsService.SettingsValidationError, "Settings");
};

router.get("/settings", async (_req, res) => {
  try {
    res.status(200).json(await settingsService.getSettings());
  } catch (error) {
    handleError(res, error);
  }
});

router.put("/settings/general", async (req, res) => {
  try {
    res.status(200).json(await settingsService.updateGeneralSettings(req.body));
  } catch (error) {
    handleError(res, error);
  }
});

router.post("/settings/shipping", async (req, res) => {
  try {
    res.status(201).json(await settingsService.createShipping(req.body));
  } catch (error) {
    handleError(res, error);
  }
});

router.put("/settings/shipping/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ message: "Invalid shipping ID" });
    return;
  }
  try {
    res.status(200).json(await settingsService.updateShipping(id, req.body));
  } catch (error) {
    handleError(res, error);
  }
});

router.post("/settings/payments", async (req, res) => {
  try {
    res.status(201).json(await settingsService.createPayment(req.body));
  } catch (error) {
    handleError(res, error);
  }
});

router.put("/settings/payments/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ message: "Invalid payment ID" });
    return;
  }
  try {
    res.status(200).json(await settingsService.updatePayment(id, req.body));
  } catch (error) {
    handleError(res, error);
  }
});

router.post("/settings/returns", async (req, res) => {
  try {
    res.status(201).json(await settingsService.createReturnPolicy(req.body));
  } catch (error) {
    handleError(res, error);
  }
});

router.put("/settings/returns/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ message: "Invalid return policy ID" });
    return;
  }
  try {
    res.status(200).json(await settingsService.updateReturnPolicy(id, req.body));
  } catch (error) {
    handleError(res, error);
  }
});
