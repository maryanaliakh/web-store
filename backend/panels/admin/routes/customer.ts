import { Router } from "express";
import * as service from "../services/customer";
import { requireCustomerAdmin } from "../middleware/customer/customerAdminAuth";

export const router = Router();
router.use(requireCustomerAdmin);

router.get("/customers", async (req, res) => {
  try {
    res.json(await service.listCustomers(req.query));
  } catch (error) {
    res.status(400).json({ message: error instanceof Error ? error.message : "Could not load customers" });
  }
});

// Register export before "/customers/:id".
router.get("/customers/export", async (req, res) => {
  try {
    const result = await service.exportCustomersCsv(req.query);
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="customers.csv"');
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Export-Truncated", result.truncated ? "true" : "false");
    res.send(result.csv);
  } catch (error) {
    res.status(400).json({ message: error instanceof Error ? error.message : "Could not export customers" });
  }
});

router.get("/customers/:id", async (req, res) => {
  try {
    res.json(await service.getCustomer(req.params.id));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not load customer";
    res.status(message === "Customer not found" ? 404 : 400).json({ message });
  }
});

router.patch("/customers/:id/block", async (req, res) => {
  try {
    res.json(await service.changeCustomerBlocked(req.params.id, req.body, res.locals.adminId));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not change account status";
    res.status(message === "Customer not found" ? 404 : 400).json({ message });
  }
});
