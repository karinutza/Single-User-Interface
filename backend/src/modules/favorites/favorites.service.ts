import { favoritesRepository } from "./favorites.repository";
import { entriesRepository } from "../entries/entries.repository";
import { ApiError } from "../../utils/ApiError";

export const favoritesService = {
  async getUserFavorites(userId: number) {
    return await favoritesRepository.findByUserId(userId);
  },

  async addFavorite(userId: number, entryId: number) {
    if (!entryId) {
      throw new ApiError(400, "ID-ul aplicației (entryId) este obligatoriu.");
    }

    const entryExists = await entriesRepository.findById(entryId.toString());
    if (!entryExists) {
      throw new ApiError(404, "Aplicația pe care încerci să o adaugi la favorite nu există.");
    }

    const isAlreadyFavorite = await favoritesRepository.checkIfExists(userId, entryId);
    if (isAlreadyFavorite) {
      throw new ApiError(409, "Aplicația este deja în lista ta de favorite.");
    }

    await favoritesRepository.create(userId, entryId);
    return { message: "Adăugat la favorite cu succes." };
  },

  async removeFavorite(userId: number, entryId: number) {
    if (!entryId) {
      throw new ApiError(400, "ID-ul aplicației (entryId) este obligatoriu.");
    }

    const isFavorite = await favoritesRepository.checkIfExists(userId, entryId);
    if (!isFavorite) {
      throw new ApiError(404, "Această aplicație nu se află în lista ta de favorite.");
    }

    await favoritesRepository.delete(userId, entryId);
    return { message: "Șters din favorite cu succes." };
  }
};
