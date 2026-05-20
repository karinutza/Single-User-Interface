import { Router } from "express";
import { favoritesController } from "./favorites.controller";
import { requireAuth } from "../../middlewares/requireAuth";

const router = Router();

router.use(requireAuth);

router.get("/", favoritesController.getMyFavorites);
router.post("/", favoritesController.addFavorite);
router.delete("/:entryId", favoritesController.removeFavorite);

export default router;