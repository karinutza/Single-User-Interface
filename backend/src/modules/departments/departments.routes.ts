import { Router } from "express";
import { departmentsController } from "./departments.controller";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireAdmin } from "../../middlewares/requireAdmin";

const router = Router();

// Rute accesibile pentru toți utilizatorii logați
router.get("/", requireAuth, departmentsController.getAllDepartments);
router.get("/:id", requireAuth, departmentsController.getDepartmentById);

// Rute protejate (doar pentru Admin, IT, HR etc. - în funcție de logica din requireAdmin)
router.post("/", requireAuth, requireAdmin, departmentsController.createDepartment);
router.put("/:id", requireAuth, requireAdmin, departmentsController.updateDepartment);
router.delete("/:id", requireAuth, requireAdmin, departmentsController.deleteDepartment);

export default router;