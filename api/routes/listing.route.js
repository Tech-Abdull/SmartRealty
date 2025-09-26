import express from "express";
import {
  createListing,
  deleteListing,
  updateListing,
  getListing,
  getListings,
  recordView,
} from "../controllers/listing.controller.js";
import { verifyToken, canManageListings, requireOwnershipOrAdmin } from "../utils/rbac.js";

const router = express.Router();

router.post("/create", verifyToken, canManageListings, createListing); //Create Listings
router.delete("/delete/:id", verifyToken, requireOwnershipOrAdmin(), deleteListing); //Delete Listings
router.post("/update/:id", verifyToken, requireOwnershipOrAdmin(), updateListing); //Update Listings
router.get("/get/:id", getListing); //Get Single Listing
router.post("/view/:id", verifyToken, recordView); //Record view
router.get("/get", getListings); //Get Listings

export default router;
