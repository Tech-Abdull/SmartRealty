import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaSearch, FaFilter, FaTimes, FaHome, FaCar, FaCouch, FaTag, FaSort } from "react-icons/fa";
import ListingItem from "../components/ListingItem";
import { getApiUrl } from '../utils/constants';

//Search Page
export default function Search() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebardata, setSidebardata] = useState({
    searchTerm: "",
    type: "all",
    propertyType: "all",
    city: "all",
    parking: false,
    furnished: false,
    offer: false,
    sort: "createdAt",
    order: "desc",
    minPrice: "",
    maxPrice: "",
    minBedrooms: "",
    maxBedrooms: "",
  });

  const [loading, setLoading] = useState(false);
  const [listings, setListings] = useState([]);
  const [showMore, setShowMore] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const searchTermFromUrl = urlParams.get("searchTerm");
    const typeFromUrl = urlParams.get("type");
    const propertyTypeFromUrl = urlParams.get("propertyType");
    const cityFromUrl = urlParams.get("city");
    const parkingFromUrl = urlParams.get("parking");
    const furnishedFromUrl = urlParams.get("furnished");
    const offerFromUrl = urlParams.get("offer");
    const sortFromUrl = urlParams.get("sort");
    const orderFromUrl = urlParams.get("order");
    const minPriceFromUrl = urlParams.get("minPrice");
    const maxPriceFromUrl = urlParams.get("maxPrice");
    const minBedroomsFromUrl = urlParams.get("minBedrooms");
    const maxBedroomsFromUrl = urlParams.get("maxBedrooms");

    if (
      searchTermFromUrl ||
      typeFromUrl ||
      propertyTypeFromUrl ||
      cityFromUrl ||
      parkingFromUrl ||
      furnishedFromUrl ||
      offerFromUrl ||
      sortFromUrl ||
      orderFromUrl ||
      minPriceFromUrl ||
      maxPriceFromUrl ||
      minBedroomsFromUrl ||
      maxBedroomsFromUrl
    ) {
      setSidebardata({
        searchTerm: searchTermFromUrl || "",
        type: typeFromUrl || "all",
        propertyType: propertyTypeFromUrl || "all",
        city: cityFromUrl || "all",
        parking: parkingFromUrl === "true" ? true : false,
        furnished: furnishedFromUrl === "true" ? true : false,
        offer: offerFromUrl === "true" ? true : false,
        sort: sortFromUrl || "createdAt",
        order: orderFromUrl || "desc",
        minPrice: minPriceFromUrl || "",
        maxPrice: maxPriceFromUrl || "",
        minBedrooms: minBedroomsFromUrl || "",
        maxBedrooms: maxBedroomsFromUrl || "",
      });
    }

    const fetchListings = async () => {
      setLoading(true);
      setShowMore(false);
      const searchQuery = urlParams.toString();
      const res = await fetch(getApiUrl(`/api/listing/get?${searchQuery}`), {
        credentials: 'include'
      });
      const data = await res.json();
      if (data.length > 8) {
        setShowMore(true);
      } else {
        setShowMore(false);
      }
      setListings(data);
      setLoading(false);
    };

    fetchListings();
  }, [location.search]);

  const handleChange = (e) => {
    if (
      e.target.id === "all" ||
      e.target.id === "rent" ||
      e.target.id === "sale" ||
      e.target.id === "lease"
    ) {
      setSidebardata({ ...sidebardata, type: e.target.id });
    }

    if (e.target.id === "searchTerm") {
      setSidebardata({ ...sidebardata, searchTerm: e.target.value });
    }

    if (e.target.id === "propertyType") {
      setSidebardata({ ...sidebardata, propertyType: e.target.value });
    }

    if (e.target.id === "city") {
      setSidebardata({ ...sidebardata, city: e.target.value });
    }

    if (
      e.target.id === "minPrice" ||
      e.target.id === "maxPrice" ||
      e.target.id === "minBedrooms" ||
      e.target.id === "maxBedrooms"
    ) {
      setSidebardata({ ...sidebardata, [e.target.id]: e.target.value });
    }

    if (
      e.target.id === "parking" ||
      e.target.id === "furnished" ||
      e.target.id === "offer"
    ) {
      setSidebardata({
        ...sidebardata,
        [e.target.id]:
          e.target.checked || e.target.checked === "true" ? true : false,
      });
    }

    if (e.target.id === "sort_order") {
      const sort = e.target.value.split("_")[0] || "createdAt";
      const order = e.target.value.split("_")[1] || "desc";
      setSidebardata({ ...sidebardata, sort, order });
    }
  };
  //Handle Submit
  const handleSubmit = (e) => {
    e.preventDefault();
    const urlParams = new URLSearchParams();
    urlParams.set("searchTerm", sidebardata.searchTerm);
    urlParams.set("type", sidebardata.type);
    urlParams.set("propertyType", sidebardata.propertyType);
    urlParams.set("city", sidebardata.city);
    urlParams.set("parking", sidebardata.parking);
    urlParams.set("furnished", sidebardata.furnished);
    urlParams.set("offer", sidebardata.offer);
    urlParams.set("sort", sidebardata.sort);
    urlParams.set("order", sidebardata.order);
    
    if (sidebardata.minPrice) urlParams.set("minPrice", sidebardata.minPrice);
    if (sidebardata.maxPrice) urlParams.set("maxPrice", sidebardata.maxPrice);
    if (sidebardata.minBedrooms) urlParams.set("minBedrooms", sidebardata.minBedrooms);
    if (sidebardata.maxBedrooms) urlParams.set("maxBedrooms", sidebardata.maxBedrooms);
    
    const searchQuery = urlParams.toString();
    navigate(`/search?${searchQuery}`);
  };

  const onShowMoreClick = async () => {
    const numberOfListings = listings.length;
    const startIndex = numberOfListings;
    const urlParams = new URLSearchParams(location.search);
    urlParams.set("startIndex", startIndex);
    const searchQuery = urlParams.toString();
    const res = await fetch(getApiUrl(`/api/listing/get?${searchQuery}`), {
      credentials: 'include'
    });
    const data = await res.json();
    if (data.length < 9) {
      setShowMore(false);
    }
    setListings([...listings, ...data]);
  };
  return (
    <div className="min-h-screen bg-misty-rose">
      {/* Header Section */}
      <div className="bg-white border-b border-dun">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Search Header */}
            <div>
              <h1 className="text-3xl font-bold text-eggplant mb-2">
                Find Your Perfect Property
              </h1>
              <p className="text-rosy-brown">
                {listings.length > 0 
                  ? `${listings.length} properties found` 
                  : loading 
                    ? "Searching..." 
                    : "Enter your search criteria below"
                }
              </p>
            </div>

            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden flex items-center gap-2 bg-eggplant text-misty-rose px-4 py-2 rounded-lg"
            >
              <FaFilter />
              {showFilters ? "Hide Filters" : "Show Filters"}
            </button>
          </div>

          {/* Quick Search Bar */}
          <div className="mt-6">
            <form onSubmit={handleSubmit} className="flex gap-3">
              <div className="flex-1 relative">
                <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-rosy-brown" />
                <input
                  type="text"
                  id="searchTerm"
                  placeholder="Search by location, property name, or keywords..."
                  className="w-full pl-12 pr-4 py-3 border border-dun rounded-lg bg-white focus:outline-none focus:border-old-rose focus:ring-2 focus:ring-old-rose/20 text-eggplant"
                  value={sidebardata.searchTerm}
                  onChange={handleChange}
                />
              </div>
              <button
                type="submit"
                className="bg-old-rose text-misty-rose px-6 py-3 rounded-lg font-medium hover:bg-eggplant transition-colors"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters Sidebar */}
          <div className={`lg:w-80 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-xl shadow-lg border border-dun p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-eggplant flex items-center gap-2">
                  <FaFilter />
                  Filters
                </h2>
                <button
                  onClick={() => setShowFilters(false)}
                  className="lg:hidden text-rosy-brown hover:text-eggplant"
                >
                  <FaTimes />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Listing Type */}
                <div>
                  <label className="flex items-center gap-2 font-semibold text-eggplant mb-3">
                    <FaHome />
                    Listing Type
                  </label>
                  <div className="space-y-3">
                    {[
                      { id: "all", label: "All Properties" },
                      { id: "rent", label: "For Rent" },
                      { id: "sale", label: "For Sale" },
                      { id: "lease", label: "For Lease" }
                    ].map((type) => (
                      <label key={type.id} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="type"
                          id={type.id}
                          className="w-4 h-4 text-old-rose border-dun focus:ring-old-rose"
                          onChange={handleChange}
                          checked={sidebardata.type === type.id}
                        />
                        <span className="text-rosy-brown">{type.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Property Type */}
                <div>
                  <label className="block font-semibold text-eggplant mb-3">
                    Property Type
                  </label>
                  <select
                    id="propertyType"
                    className="w-full border border-dun rounded-lg px-4 py-3 bg-white focus:outline-none focus:border-old-rose focus:ring-2 focus:ring-old-rose/20"
                    value={sidebardata.propertyType}
                    onChange={handleChange}
                  >
                    <option value="all">All Property Types</option>
                    <option value="apartment">Apartment</option>
                    <option value="bungalow">Bungalow</option>
                    <option value="mansion">Mansion</option>
                    <option value="townhouse">Townhouse</option>
                    <option value="villa">Villa</option>
                    <option value="office">Office</option>
                    <option value="shop">Shop</option>
                    <option value="warehouse">Warehouse</option>
                    <option value="plot">Plot</option>
                    <option value="commercial">Commercial</option>
                    <option value="studio">Studio</option>
                    <option value="penthouse">Penthouse</option>
                    <option value="duplex">Duplex</option>
                    <option value="maisonette">Maisonette</option>
                  </select>
                </div>

                {/* City Filter */}
                <div>
                  <label className="block font-semibold text-eggplant mb-3">
                    City
                  </label>
                  <select
                    id="city"
                    className="w-full border border-dun rounded-lg px-4 py-3 bg-white focus:outline-none focus:border-old-rose focus:ring-2 focus:ring-old-rose/20"
                    value={sidebardata.city}
                    onChange={handleChange}
                  >
                    <option value="all">All Cities</option>
                    <option value="Nairobi">Nairobi</option>
                    <option value="Mombasa">Mombasa</option>
                    <option value="Eldoret">Eldoret</option>
                    <option value="Nakuru">Nakuru</option>
                    <option value="Kisumu">Kisumu</option>
                    <option value="Thika">Thika</option>
                    <option value="Machakos">Machakos</option>
                    <option value="Meru">Meru</option>
                    <option value="Nyeri">Nyeri</option>
                    <option value="Kericho">Kericho</option>
                    <option value="Kitale">Kitale</option>
                    <option value="Garissa">Garissa</option>
                    <option value="Kakamega">Kakamega</option>
                    <option value="Malindi">Malindi</option>
                    <option value="Lamu">Lamu</option>
                    <option value="Naivasha">Naivasha</option>
                    <option value="Nanyuki">Nanyuki</option>
                    <option value="Isiolo">Isiolo</option>
                    <option value="Embu">Embu</option>
                    <option value="Kitui">Kitui</option>
                  </select>
                </div>

                {/* Price Range */}
                <div>
                  <label className="block font-semibold text-eggplant mb-3">
                    Price Range (KES)
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      id="minPrice"
                      placeholder="Min Price"
                      className="border border-dun rounded-lg px-3 py-2 focus:outline-none focus:border-old-rose focus:ring-2 focus:ring-old-rose/20"
                      value={sidebardata.minPrice}
                      onChange={handleChange}
                    />
                    <input
                      type="number"
                      id="maxPrice"
                      placeholder="Max Price"
                      className="border border-dun rounded-lg px-3 py-2 focus:outline-none focus:border-old-rose focus:ring-2 focus:ring-old-rose/20"
                      value={sidebardata.maxPrice}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Bedrooms */}
                <div>
                  <label className="block font-semibold text-eggplant mb-3">
                    Bedrooms
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      id="minBedrooms"
                      placeholder="Min"
                      min="0"
                      className="border border-dun rounded-lg px-3 py-2 focus:outline-none focus:border-old-rose focus:ring-2 focus:ring-old-rose/20"
                      value={sidebardata.minBedrooms}
                      onChange={handleChange}
                    />
                    <input
                      type="number"
                      id="maxBedrooms"
                      placeholder="Max"
                      min="0"
                      className="border border-dun rounded-lg px-3 py-2 focus:outline-none focus:border-old-rose focus:ring-2 focus:ring-old-rose/20"
                      value={sidebardata.maxBedrooms}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Special Offers */}
                <div>
                  <label className="flex items-center gap-2 font-semibold text-eggplant mb-3">
                    <FaTag />
                    Special Offers
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      id="offer"
                      className="w-4 h-4 text-old-rose border-dun rounded focus:ring-old-rose"
                      onChange={handleChange}
                      checked={sidebardata.offer}
                    />
                    <span className="text-rosy-brown">Properties with discounts</span>
                  </label>
                </div>

                {/* Amenities */}
                <div>
                  <label className="flex items-center gap-2 font-semibold text-eggplant mb-3">
                    <FaCouch />
                    Amenities
                  </label>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        id="parking"
                        className="w-4 h-4 text-old-rose border-dun rounded focus:ring-old-rose"
                        onChange={handleChange}
                        checked={sidebardata.parking}
                      />
                      <FaCar className="text-rosy-brown" />
                      <span className="text-rosy-brown">Parking Available</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        id="furnished"
                        className="w-4 h-4 text-old-rose border-dun rounded focus:ring-old-rose"
                        onChange={handleChange}
                        checked={sidebardata.furnished}
                      />
                      <FaCouch className="text-rosy-brown" />
                      <span className="text-rosy-brown">Furnished</span>
                    </label>
                  </div>
                </div>

                {/* Sort Options */}
                <div>
                  <label className="flex items-center gap-2 font-semibold text-eggplant mb-3">
                    <FaSort />
                    Sort By
                  </label>
                  <select
                    onChange={handleChange}
                    defaultValue={"createdAt_desc"}
                    id="sort_order"
                    className="w-full border border-dun rounded-lg p-3 bg-white focus:outline-none focus:border-old-rose text-eggplant"
                  >
                    <option value="regularPrice_desc">Price: High to Low</option>
                    <option value="regularPrice_asc">Price: Low to High</option>
                    <option value="createdAt_desc">Newest First</option>
                    <option value="createdAt_asc">Oldest First</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full bg-eggplant text-misty-rose py-3 rounded-lg font-medium hover:bg-old-rose transition-colors"
                >
                  Apply Filters
                </button>
              </form>
            </div>
          </div>

          {/* Results Section */}
          <div className="flex-1">
            {/* Results Header */}
            <div className="bg-white rounded-xl shadow-lg border border-dun p-6 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-eggplant">
                    {loading ? "Searching Properties..." : "Search Results"}
                  </h2>
                  {!loading && (
                    <p className="text-rosy-brown text-sm mt-1">
                      {listings.length === 0 
                        ? "No properties match your criteria"
                        : `Showing ${listings.length} ${listings.length === 1 ? 'property' : 'properties'}`
                      }
                    </p>
                  )}
                </div>
                
                {listings.length > 0 && (
                  <div className="text-sm text-rosy-brown">
                    Sorted by: {
                      sidebardata.sort === 'regularPrice' 
                        ? `Price (${sidebardata.order === 'desc' ? 'High to Low' : 'Low to High'})`
                        : `Date (${sidebardata.order === 'desc' ? 'Newest' : 'Oldest'})`
                    }
                  </div>
                )}
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="bg-white rounded-xl shadow-lg border border-dun p-12 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-old-rose mx-auto mb-4"></div>
                <p className="text-rosy-brown">Finding the perfect properties for you...</p>
              </div>
            )}

            {/* No Results */}
            {!loading && listings.length === 0 && (
              <div className="bg-white rounded-xl shadow-lg border border-dun p-12 text-center">
                <FaHome className="text-6xl text-dun mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-eggplant mb-2">No Properties Found</h3>
                <p className="text-rosy-brown mb-6">
                  Try adjusting your search criteria or browse all properties.
                </p>
                <button
                  onClick={() => {
                    setSidebardata({
                      searchTerm: "",
                      type: "all",
                      propertyType: "all",
                      city: "all",
                      parking: false,
                      furnished: false,
                      offer: false,
                      sort: "createdAt",
                      order: "desc",
                      minPrice: "",
                      maxPrice: "",
                      minBedrooms: "",
                      maxBedrooms: "",
                    });
                    navigate("/search");
                  }}
                  className="bg-old-rose text-misty-rose px-6 py-3 rounded-lg font-medium hover:bg-eggplant transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            )}

            {/* Results Grid */}
            {!loading && listings.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6">
                {listings.map((listing) => (
                  <ListingItem key={listing._id} listing={listing} />
                ))}
              </div>
            )}

            {/* Load More Button */}
            {showMore && (
              <div className="mt-8 text-center">
                <button
                  onClick={onShowMoreClick}
                  className="bg-misty-rose text-eggplant px-8 py-3 rounded-lg font-medium border border-dun hover:bg-dun transition-colors"
                >
                  Load More Properties
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
