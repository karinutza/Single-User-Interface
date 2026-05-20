import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { favoritesService } from "./favorites.service";

export const favoritesController = {
  getMyFavorites: asyncHandler(async (req: Request, res: Response) => {
    const userId = parseInt(req.user!.id, 10);
    const favorites = await favoritesService.getUserFavorites(userId);
    res.json(favorites);
  }),

  addFavorite: asyncHandler(async (req: Request, res: Response) => {
    const userId = parseInt(req.user!.id, 10);
    const entryId = parseInt(req.body.entryId, 10);
    const result = await favoritesService.addFavorite(userId, entryId);
    res.status(201).json(result);
  }),

  removeFavorite: asyncHandler(async (req: Request, res: Response) => {
    const userId = parseInt(req.user!.id, 10);
    const entryId = parseInt(req.params.entryId as string, 10);
    await favoritesService.removeFavorite(userId, entryId);
    res.status(204).send();
  })
};
