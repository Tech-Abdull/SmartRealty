import User from "../models/user.model.js";
import Listing from "../models/listing.model.js";
import { errorHandler } from "../utils/error.js";

// Add to favorites
export const addToFavorites = async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const userId = req.userId;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    // Check if listing exists
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return next(errorHandler(404, "Listing not found"));
    }

    // Check if already in favorites
    if (user.favorites.includes(listingId)) {
      return next(errorHandler(400, "Listing already in favorites"));
    }

    // Add to favorites
    await User.findByIdAndUpdate(userId, {
      $push: { favorites: listingId }
    });

    res.status(200).json({ message: "Added to favorites successfully" });
  } catch (error) {
    next(error);
  }
};

// Remove from favorites
export const removeFromFavorites = async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const userId = req.userId;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    // Remove from favorites
    await User.findByIdAndUpdate(userId, {
      $pull: { favorites: listingId }
    });

    res.status(200).json({ message: "Removed from favorites successfully" });
  } catch (error) {
    next(error);
  }
};

// Get user's favorites
export const getFavorites = async (req, res, next) => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId).populate({
      path: 'favorites',
      match: { _id: { $exists: true } } // Only populated if listing still exists
    });

    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    res.status(200).json(user.favorites || []);
  } catch (error) {
    next(error);
  }
};

// Check if listing is favorite
export const isFavorite = async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const userId = req.userId;

    const user = await User.findById(userId);
    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    const isFavorite = user.favorites.includes(listingId);

    res.status(200).json({ isFavorite });
  } catch (error) {
    next(error);
  }
};