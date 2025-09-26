import Listing from "../models/listing.model.js";
import { errorHandler } from "../utils/error.js";

//Create Listing
export const createListing = async (req, res, next) => {
  try {
    const listing = await Listing.create(req.body);
    return res.status(201).json(listing);
  } catch (error) {
    next(error);
  }
};

//Delete Listing
export const deleteListing = async (req, res, next) => {
  const listing = await Listing.findById(req.params.id);

  if (!listing) {
    return next(errorHandler(404, "Listing not found!"));
  }

  // Check if user is admin or owns the listing
  if (req.userRole !== 'admin' && req.userId !== listing.userRef) {
    return next(errorHandler(401, "You can only delete your own listings!"));
  }

  try {
    await Listing.findByIdAndDelete(req.params.id);
    res.status(200).json("Listing has been deleted!");
  } catch (error) {
    next(error);
  }
};

//Update Listing
export const updateListing = async (req, res, next) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    return next(errorHandler(404, "Listing not found!"));
  }
  
  // Check if user is admin or owns the listing
  if (req.userRole !== 'admin' && req.userId !== listing.userRef) {
    return next(errorHandler(401, "You can only update your own listings!"));
  }

  try {
    const updatedListing = await Listing.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.status(200).json(updatedListing);
  } catch (error) {
    next(error);
  }
};
//Get Listing
export const getListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return next(errorHandler(404, "Listing not found!"));
    }
    res.status(200).json(listing);
  } catch (error) {
    next(error);
  }
};

//Record Listing View
export const recordView = async (req, res, next) => {
  try {
    const listingId = req.params.id;
    const userId = req.userId;

    if (!userId) {
      return res.status(200).json({ message: "View recorded for anonymous user" });
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return next(errorHandler(404, "Listing not found!"));
    }

    // Check if user already viewed this listing
    const alreadyViewed = listing.viewedBy.some(
      view => view.userId && view.userId.toString() === userId
    );

    if (!alreadyViewed) {
      // Add user to viewedBy array and increment views
      await Listing.findByIdAndUpdate(listingId, {
        $push: { viewedBy: { userId, viewedAt: new Date() } },
        $inc: { views: 1 }
      });
    }

    res.status(200).json({ message: "View recorded successfully" });
  } catch (error) {
    next(error);
  }
};
//Search Functionality
export const getListings = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 9;
    const startIndex = parseInt(req.query.startIndex) || 0;
    
    let offer = req.query.offer;
    if (offer === undefined || offer === "false") {
      offer = { $in: [false, true] };
    }

    let furnished = req.query.furnished;
    if (furnished === undefined || furnished === "false") {
      furnished = { $in: [false, true] };
    }

    let parking = req.query.parking;
    if (parking === undefined || parking === "false") {
      parking = { $in: [false, true] };
    }

    let type = req.query.type;
    if (type === undefined || type === "all") {
      type = { $in: ["sale", "rent", "lease"] };
    }

    // Handle property type filter
    let propertyType = req.query.propertyType;
    let propertyTypeQuery = {};
    if (propertyType && propertyType !== "all") {
      propertyTypeQuery.propertyType = propertyType;
    }

    // Handle city filter  
    let city = req.query.city;
    let cityQuery = {};
    if (city && city !== "all") {
      cityQuery.city = city;
    }

    // Build search query
    const searchQuery = {};

    // Search term - search in name, description, address, city, county
    const searchTerm = req.query.searchTerm || "";
    if (searchTerm) {
      searchQuery.$or = [
        { name: { $regex: searchTerm, $options: "i" } },
        { description: { $regex: searchTerm, $options: "i" } },
        { address: { $regex: searchTerm, $options: "i" } },
        { city: { $regex: searchTerm, $options: "i" } },
        { county: { $regex: searchTerm, $options: "i" } }
      ];
    }

    // Add filters to search query
    searchQuery.offer = offer;
    searchQuery.furnished = furnished;
    searchQuery.parking = parking;
    searchQuery.type = type;
    
    // Only add propertyType and city filters if they are specified
    if (Object.keys(propertyTypeQuery).length > 0) {
      Object.assign(searchQuery, propertyTypeQuery);
    }
    if (Object.keys(cityQuery).length > 0) {
      Object.assign(searchQuery, cityQuery);
    }

    // Price range filter
    if (req.query.minPrice || req.query.maxPrice) {
      searchQuery.regularPrice = {};
      if (req.query.minPrice) {
        searchQuery.regularPrice.$gte = parseInt(req.query.minPrice);
      }
      if (req.query.maxPrice) {
        searchQuery.regularPrice.$lte = parseInt(req.query.maxPrice);
      }
    }

    // Bedrooms filter
    if (req.query.minBedrooms || req.query.maxBedrooms) {
      searchQuery.bedrooms = {};
      if (req.query.minBedrooms) {
        searchQuery.bedrooms.$gte = parseInt(req.query.minBedrooms);
      }
      if (req.query.maxBedrooms) {
        searchQuery.bedrooms.$lte = parseInt(req.query.maxBedrooms);
      }
    }

    const sort = req.query.sort || "createdAt";
    const order = req.query.order || "desc";

    const listings = await Listing.find(searchQuery)
      .sort({ [sort]: order })
      .limit(limit)
      .skip(startIndex);

    return res.status(200).json(listings);
  } catch (error) {
    next(error);
  }
};
