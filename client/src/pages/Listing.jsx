import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import SwiperCore from "swiper";
import { useSelector } from "react-redux";
import { Navigation } from "swiper/modules";
import "swiper/css/bundle";
import { getApiUrl } from '../utils/constants';
import {
  FaBath,
  FaBed,
  FaChair,
  FaMapMarkerAlt,
  FaParking,
  FaShare,
  FaHome,
  FaCalendarAlt,
  FaRulerCombined,
  FaCity,
  FaCheckCircle,
  FaEye,
} from "react-icons/fa";
import Contact from "../components/Contact";
import FavoriteButton from "../components/FavoriteButton";
import BookAppointment from "../components/BookAppointment";


export default function Listing() {
  SwiperCore.use([Navigation]);
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [contact, setContact] = useState(false);
  const [showBooking, setShowBooking] = useState(false);
  const params = useParams();
  const { currentUser } = useSelector((state) => state.user);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true);
        const res = await fetch(getApiUrl(`/api/listing/get/${params.listingId}`), {
          credentials: 'include'
        });
        const data = await res.json();
        if (data.success === false) {
          setError(true);
          setLoading(false);
          return;
        }
        setListing(data);
        setLoading(false);
        setError(false);
        
        // Record view if user is logged in
        if (currentUser) {
          recordView();
        }
      } catch (error) {
        setError(true);
        setLoading(false);
      }
    };
    fetchListing();
  }, [params.listingId, currentUser]);

  const recordView = async () => {
    try {
      await fetch(getApiUrl(`/api/listing/view/${params.listingId}`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
    } catch (error) {
      console.error('Error recording view:', error);
    }
  };

  const handleBookingSuccess = (appointment) => {
    alert('Appointment booked successfully! You will receive a confirmation shortly.');
  };
  console.log(listing);
  //Listings
  return (
    <main>
      {loading && <p className="text-center my-7 text-2xl">Loading...</p>}
      {error && (
        <p className="text-center my-7 text-2xl">Something went wrong!</p>
      )}
      {listing && !loading && !error && (
        <div>
          <Swiper navigation>
            {listing.imageUrls.map((url) => (
              <SwiperSlide key={url}>
                <div
                  className="h-[550px]"
                  style={{
                    background: `url(${url}) center no-repeat`,
                    backgroundSize: "cover",
                  }}
                ></div>
              </SwiperSlide>
            ))}
          </Swiper>
          <div className="fixed top-[13%] right-[3%] z-10 border rounded-full w-12 h-12 flex justify-center items-center bg-slate-100 cursor-pointer">
            <FaShare
              className="text-slate-500"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                setCopied(true);
                setTimeout(() => {
                  setCopied(false);
                }, 2000);
              }}
            />
          </div>
          {copied && (
            <p className="fixed top-[23%] right-[5%] z-10 rounded-md bg-slate-100 p-2">
              Link copied!
            </p>
          )}
          <div className="flex flex-col max-w-4xl mx-auto p-3 my-7 gap-4">
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <p className="text-2xl font-semibold text-eggplant">
                  {listing.name} - KES{" "}
                  {listing.offer
                    ? listing.discountPrice.toLocaleString("en-KE")
                    : listing.regularPrice.toLocaleString("en-KE")}
                  {listing.type === "rent" && " / month"}
                  {listing.type === "lease" && " / year"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {listing.views > 0 && (
                  <div className="flex items-center gap-1 text-rosy-brown">
                    <FaEye className="text-old-rose" />
                    <span className="text-sm">{listing.views} views</span>
                  </div>
                )}
                <FavoriteButton listingId={listing._id} className="shadow-md" />
              </div>
            </div>
            <p className="flex items-center mt-6 gap-2 text-rosy-brown text-sm">
              <FaMapMarkerAlt className="text-old-rose" />
              {listing.address}
              {listing.city && (
                <span className="ml-2">
                  <FaCity className="inline text-old-rose mr-1" />
                  {listing.city}
                  {listing.county && `, ${listing.county}`}
                </span>
              )}
            </p>
            
            {/* Property Type */}
            {listing.propertyType && (
              <p className="flex items-center gap-2 text-rosy-brown text-sm">
                <FaHome className="text-old-rose" />
                <span className="font-medium">Property Type:</span>
                <span className="capitalize">{listing.propertyType}</span>
              </p>
            )}
            
            <div className="flex gap-4">
              <p className="bg-eggplant w-full max-w-[200px] text-misty-rose text-center p-1 rounded-md">
                {listing.type === "rent" ? "For Rent" : listing.type === "lease" ? "For Lease" : "For Sale"}
              </p>
              {listing.offer && (
                <p className="bg-old-rose w-full max-w-[200px] text-misty-rose text-center p-1 rounded-md">
                  KES {(+listing.regularPrice - +listing.discountPrice).toLocaleString("en-KE")} OFF
                </p>
              )}
            </div>
            
            <p className="text-rosy-brown">
              <span className="font-semibold text-eggplant">Description - </span>
              {listing.description}
            </p>
            
            {/* Property Details */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-eggplant mb-3">Property Details</h3>
              <ul className="text-old-rose font-semibold text-sm flex flex-wrap items-center gap-4 sm:gap-6">
                <li className="flex items-center gap-1 whitespace-nowrap">
                  <FaBed className="text-lg" />
                  {listing.bedrooms > 1
                    ? `${listing.bedrooms} beds`
                    : `${listing.bedrooms} bed`}
                </li>
                <li className="flex items-center gap-1 whitespace-nowrap">
                  <FaBath className="text-lg" />
                  {listing.bathrooms > 1
                    ? `${listing.bathrooms} baths`
                    : `${listing.bathrooms} bath`}
                </li>
                <li className="flex items-center gap-1 whitespace-nowrap">
                  <FaParking className="text-lg" />
                  {listing.parking ? "Parking spot" : "No Parking"}
                </li>
                <li className="flex items-center gap-1 whitespace-nowrap">
                  <FaChair className="text-lg" />
                  {listing.furnished ? "Furnished" : "Unfurnished"}
                </li>
                {listing.size && (
                  <li className="flex items-center gap-1 whitespace-nowrap">
                    <FaRulerCombined className="text-lg" />
                    {listing.size} sq ft
                  </li>
                )}
                {listing.yearBuilt && (
                  <li className="flex items-center gap-1 whitespace-nowrap">
                    <FaCalendarAlt className="text-lg" />
                    Built in {listing.yearBuilt}
                  </li>
                )}
              </ul>
              
              {listing.availableFrom && (
                <div className="mt-3">
                  <p className="flex items-center gap-2 text-sm text-rosy-brown">
                    <FaCalendarAlt className="text-old-rose" />
                    <span className="font-medium">Available from:</span>
                    {new Date(listing.availableFrom).toLocaleDateString('en-KE')}
                  </p>
                </div>
              )}
            </div>
            
            {/* Amenities */}
            {listing.amenities && listing.amenities.length > 0 && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-eggplant mb-3">Amenities</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {listing.amenities.map((amenity, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm text-rosy-brown">
                      <FaCheckCircle className="text-old-rose text-xs" />
                      {amenity}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {currentUser && listing.userRef !== currentUser._id && !contact && (
              <div className="flex gap-3">
                <button
                  onClick={() => setContact(true)}
                  className="flex-1 bg-eggplant text-misty-rose rounded-lg uppercase hover:bg-old-rose transition-colors p-3"
                >
                  Contact landlord
                </button>
                <button
                  onClick={() => setShowBooking(true)}
                  className="flex-1 bg-old-rose text-misty-rose rounded-lg uppercase hover:bg-eggplant transition-colors p-3 flex items-center justify-center gap-2"
                >
                  <FaCalendarAlt />
                  Book Viewing
                </button>
              </div>
            )}
            {contact && <Contact listing={listing} />}
            <BookAppointment 
              listing={listing}
              isOpen={showBooking}
              onClose={() => setShowBooking(false)}
              onSuccess={handleBookingSuccess}
            />
          </div>
        </div>
      )}
    </main>
  );
}
