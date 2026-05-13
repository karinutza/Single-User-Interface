import { Router } from "express";
import { entriesController } from "./entries.controller";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireAdmin } from "../../middlewares/requireAdmin";

const router = Router();

// Citire: oricine e logat
router.get("/", requireAuth, entriesController.getAllEntries);
router.get("/:id", requireAuth, entriesController.getEntryById);

// Modificare: doar admin-ul
router.post("/", requireAuth, requireAdmin, entriesController.createEntry);
router.put("/:id", requireAuth, requireAdmin, entriesController.updateEntry);
router.delete("/:id", requireAuth, requireAdmin, entriesController.deleteEntry);

export default router;
