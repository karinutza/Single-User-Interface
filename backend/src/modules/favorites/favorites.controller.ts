import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { favoritesService } from "./favorites.service";
import { ApiError } from "../../utils/ApiError";

export const favoritesController = {
  getMyFavorites: asyncHandler(async (req: Request, res: Response) => {
    // req.user este setat de middleware-ul requireAuth
    if (!req.user || !req.user.id) throw new ApiError(401, "Neautorizat.");
    
    // Transformăm ID-ul în număr pentru SQL Server
    const userId = parseInt(req.user.id);
    
    const favorites = await favoritesService.getUserFavorites(userId);
    res.json(favorites);
  }),

  addFavorite: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user || !req.user.id) throw new ApiError(401, "Neautorizat.");
    
    const userId = parseInt(req.user.id);
    const entryId = parseInt(req.body.entryId); // Așteptăm { "entryId": 5 } în body

    const result = await favoritesService.addFavorite(userId, entryId);
    res.status(201).json(result);
  }),

  removeFavorite: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user || !req.user.id) throw new ApiError(401, "Neautorizat.");
    
    const userId = parseInt(req.user.id);
    const entryId = parseInt(req.params.entryId as string); // Din URL: /api/favorites/5

    await favoritesService.removeFavorite(userId, entryId);
    res.status(204).send();
  })
};