import mongoose from "mongoose";

const listingSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      enum: [
        'Nairobi', 'Mombasa', 'Eldoret', 'Nakuru', 'Kisumu', 
        'Thika', 'Machakos', 'Meru', 'Nyeri', 'Kericho',
        'Kitale', 'Garissa', 'Kakamega', 'Malindi', 'Lamu',
        'Naivasha', 'Nanyuki', 'Isiolo', 'Embu', 'Kitui'
      ]
    },
    county: {
      type: String,
      required: true,
    },
    propertyType: {
      type: String,
      enum: [
        'apartment', 'bungalow', 'mansion', 'townhouse', 'villa',
        'office', 'shop', 'warehouse', 'plot', 'commercial',
        'studio', 'penthouse', 'duplex', 'maisonette'
      ]
    },
    regularPrice: {
      type: Number,
      required: true,
    },
    discountPrice: {
      type: Number,
      required: true,
    },
    bathrooms: {
      type: Number,
      required: true,
    },
    bedrooms: {
      type: Number,
      required: true,
    },
    furnished: {
      type: Boolean,
      required: true,
    },
    parking: {
      type: Boolean,
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: ['rent', 'sale', 'lease']
    },
    // Additional property features
    amenities: {
      type: [String],
      default: []
    },
    size: {
      type: Number, // in square feet or meters
      required: false
    },
    yearBuilt: {
      type: Number,
      required: false
    },
    availableFrom: {
      type: Date,
      default: Date.now
    },
    offer: {
      type: Boolean,
      required: true,
    },
    imageUrls: {
      type: Array,
      required: true,
    },
    userRef: {
      type: String,
      required: true,
    },
    // Client interaction features
    views: {
      type: Number,
      default: 0
    },
    viewedBy: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      viewedAt: {
        type: Date,
        default: Date.now
      }
    }],
  },
  { timestamps: true }
);

const Listing = mongoose.model("Listing", listingSchema);

export default Listing;
