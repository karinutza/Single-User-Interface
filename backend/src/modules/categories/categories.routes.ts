import { Router } from "express";
import { categoriesController } from "./categories.controller";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireAdmin } from "../../middlewares/requireAdmin";

const router = Router();

// Toți utilizatorii pot vedea categoriile
router.get("/", requireAuth, categoriesController.getAllCategories);
router.get("/:id", requireAuth, categoriesController.getCategoryById);

// Doar Admin-ul poate modifica categoriile
router.post("/", requireAuth, requireAdmin, categoriesController.createCategory);
router.put("/:id", requireAuth, requireAdmin, categoriesController.updateCategory);
router.delete("/:id", requireAuth, requireAdmin, categoriesController.deleteCategory);

export default router;
