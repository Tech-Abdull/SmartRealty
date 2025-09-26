import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { getApiUrl } from '../utils/constants';

export default function CreateListing() {
  const { currentUser } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [formData, setFormData] = useState({
    imageUrls: [],
    name: "",
    description: "",
    address: "",
    city: "Nairobi",
    county: "",
    propertyType: "apartment",
    type: "rent",
    bedrooms: 1,
    bathrooms: 1,
    regularPrice: 5000,
    discountPrice: 0,
    offer: false,
    parking: false,
    furnished: false,
    amenities: [],
    size: "",
    yearBuilt: "",
    availableFrom: "",
  });
  const [imageUploadError, setImageUploadError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  // Check authorization on component mount
  useEffect(() => {
    if (!currentUser) {
      navigate('/sign-in');
      return;
    }
    
    if (currentUser.role !== 'company' && currentUser.role !== 'admin') {
      navigate('/');
      return;
    }
    
    if (currentUser.role === 'company' && !currentUser.isApproved) {
      // Don't navigate away, just show the unauthorized message
      return;
    }
  }, [currentUser, navigate]);

  // Show unauthorized message for non-approved companies
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-misty-rose flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-dun max-w-md text-center">
          <h2 className="text-2xl font-bold text-eggplant mb-4">Authentication Required</h2>
          <p className="text-rosy-brown mb-6">Please sign in to access this page.</p>
          <Link 
            to="/sign-in"
            className="bg-old-rose text-white px-6 py-3 rounded-lg hover:bg-rosy-brown transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (currentUser.role !== 'company' && currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-misty-rose flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-dun max-w-lg text-center">
          <h2 className="text-2xl font-bold text-eggplant mb-4">Access Denied</h2>
          <p className="text-rosy-brown mb-6">
            Only real estate companies can create property listings. 
            If you're a real estate company, please register for a company account.
          </p>
          <div className="flex gap-4 justify-center">
            <Link 
              to="/company-signup"
              className="bg-old-rose text-white px-6 py-3 rounded-lg hover:bg-rosy-brown transition-colors"
            >
              Company Registration
            </Link>
            <Link 
              to="/"
              className="bg-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-400 transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (currentUser.role === 'company' && !currentUser.isApproved) {
    return (
      <div className="min-h-screen bg-misty-rose flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-dun max-w-lg text-center">
          <div className="text-6xl mb-4">⏳</div>
          <h2 className="text-2xl font-bold text-eggplant mb-4">Approval Pending</h2>
          <p className="text-rosy-brown mb-6">
            Your company registration is currently under review by our administrators. 
            You'll be able to create property listings once your company is approved.
          </p>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-yellow-800 text-sm">
              <strong>Company:</strong> {currentUser.companyName}<br/>
              <strong>Status:</strong> Pending Approval<br/>
              <strong>Estimated Review Time:</strong> 1-2 business days
            </p>
          </div>
          <div className="flex gap-4 justify-center">
            <Link 
              to="/profile"
              className="bg-old-rose text-white px-6 py-3 rounded-lg hover:bg-rosy-brown transition-colors"
            >
              View Profile
            </Link>
            <Link 
              to="/"
              className="bg-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-400 transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* Handle Submit */
  const handleImageSubmit = (e) => {
    if (files.length > 0 && files.length + formData.imageUrls.length < 7) {
      setUploading(true);
      setImageUploadError(false);
      const promises = [];

      for (let i = 0; i < files.length; i++) {
        promises.push(uploadImageToCloudinary(files[i]));
      }
      Promise.all(promises)
        .then((urls) => {
          setFormData({
            ...formData,
            imageUrls: formData.imageUrls.concat(urls),
          });
          setImageUploadError(false);
          setUploading(false);
        })
        .catch((err) => {
          setImageUploadError("Image upload failed (10 mb max per image)");
          setUploading(false);
        });
    } else {
      setImageUploadError("You can only upload 6 images per listing");
      setUploading(false);
    }
  };

  const uploadImageToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: 'POST',
          body: formData,
        }
      );
      
      if (!response.ok) {
        throw new Error('Upload failed');
      }
      
      const data = await response.json();
      return data.secure_url;
    } catch (error) {
      console.error('Cloudinary upload failed:', error);
      throw error;
    }
  };
  /* Handle Remove Image */
  const handleRemoveImage = (index) => {
    setFormData({
      ...formData,
      imageUrls: formData.imageUrls.filter((_, i) => i !== index),
    });
  };
  /* Handle Change */
  const handleChange = (e) => {
    if (e.target.id === "sale" || e.target.id === "rent" || e.target.id === "lease") {
      setFormData({
        ...formData,
        type: e.target.id,
      });
    }

    if (
      e.target.id === "parking" ||
      e.target.id === "furnished" ||
      e.target.id === "offer"
    ) {
      setFormData({
        ...formData,
        [e.target.id]: e.target.checked,
      });
    }

    if (
      e.target.type === "number" ||
      e.target.type === "text" ||
      e.target.type === "textarea" ||
      e.target.type === "date" ||
      e.target.tagName === "SELECT"
    ) {
      setFormData({
        ...formData,
        [e.target.id]: e.target.value,
      });
    }
  };
  /* Handle Submit */
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData.imageUrls.length < 1)
        return setError("You must upload at least one image");
      if (+formData.regularPrice < +formData.discountPrice)
        return setError("Discount price must be lower than regular price");
      setLoading(true);
      setError(false);
      const res = await fetch(getApiUrl("/api/listing/create"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: 'include',
        body: JSON.stringify({
          ...formData,
          userRef: currentUser._id,
        }),
      });
      const data = await res.json();
      setLoading(false);
      if (data.success === false) {
        setError(data.message);
      }
      navigate(`/listing/${data._id}`);
    } catch (error) {
      setError(error.message);
      setLoading(false);
    }
  };
  return (
    <main className="p-3 max-w-4xl mx-auto">
      <h1 className="text-3xl font-semibold text-center my-7">
        Create a Listing
      </h1>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4">
        {/* LEFT SIDE */}
        <div className="flex flex-col gap-4 flex-1">
          <input
            type="text"
            placeholder="Name"
            className="border p-3 rounded-lg"
            id="name"
            maxLength="62"
            minLength="10"
            required
            onChange={handleChange}
            value={formData.name}
          />
          <textarea
            type="text"
            placeholder="Description"
            className="border p-3 rounded-lg"
            id="description"
            required
            onChange={handleChange}
            value={formData.description}
          />
          <input
            type="text"
            placeholder="Address"
            className="border p-3 rounded-lg"
            id="address"
            required
            onChange={handleChange}
            value={formData.address}
          />
          
          {/* Location Fields */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-2">City *</label>
              <select
                id="city"
                className="border p-3 rounded-lg w-full"
                required
                onChange={handleChange}
                value={formData.city}
              >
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
            <div className="flex-1">
              <label className="block text-sm font-medium mb-2">County *</label>
              <input
                type="text"
                placeholder="County"
                className="border p-3 rounded-lg w-full"
                id="county"
                required
                onChange={handleChange}
                value={formData.county}
              />
            </div>
          </div>

          {/* Property Type */}
          <div>
            <label className="block text-sm font-medium mb-2">Property Type *</label>
            <select
              id="propertyType"
              className="border p-3 rounded-lg w-full"
              required
              onChange={handleChange}
              value={formData.propertyType}
            >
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
          <div className="flex gap-6 flex-wrap">
            <div className="flex gap-2">
              <input
                type="checkbox"
                id="sale"
                className="w-5"
                onChange={handleChange}
                checked={formData.type === "sale"}
              />
              <span>Sell</span>
            </div>
            <div className="flex gap-2">
              <input
                type="checkbox"
                id="rent"
                className="w-5"
                onChange={handleChange}
                checked={formData.type === "rent"}
              />
              <span>Rent</span>
            </div>
            <div className="flex gap-2">
              <input
                type="checkbox"
                id="lease"
                className="w-5"
                onChange={handleChange}
                checked={formData.type === "lease"}
              />
              <span>Lease</span>
            </div>
            <div className="flex gap-2">
              <input
                type="checkbox"
                id="parking"
                className="w-5"
                onChange={handleChange}
                checked={formData.parking}
              />
              <span>Parking spot</span>
            </div>
            <div className="flex gap-2">
              <input
                type="checkbox"
                id="furnished"
                className="w-5"
                onChange={handleChange}
                checked={formData.furnished}
              />
              <span>Furnished</span>
            </div>
            <div className="flex gap-2">
              <input
                type="checkbox"
                id="offer"
                className="w-5"
                onChange={handleChange}
                checked={formData.offer}
              />
              <span>Offer</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center gap-2">
              <input
                type="number"
                id="bedrooms"
                min="1"
                max="10"
                required
                className="p-3 border border-gray-300 rounded-lg"
                onChange={handleChange}
                value={formData.bedrooms}
              />
              <p>Beds</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                id="bathrooms"
                min="1"
                max="10"
                required
                className="p-3 border border-gray-300 rounded-lg"
                onChange={handleChange}
                value={formData.bathrooms}
              />
              <p>Baths</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                id="size"
                min="0"
                placeholder="0"
                className="p-3 border border-gray-300 rounded-lg"
                onChange={handleChange}
                value={formData.size}
              />
              <p>Size (sq ft)</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                id="yearBuilt"
                min="1900"
                max="2030"
                placeholder="2020"
                className="p-3 border border-gray-300 rounded-lg"
                onChange={handleChange}
                value={formData.yearBuilt}
              />
              <p>Year Built</p>
            </div>
          </div>

          {/* Additional Fields */}
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Available From</label>
              <input
                type="date"
                id="availableFrom"
                className="border p-3 rounded-lg w-full"
                onChange={handleChange}
                value={formData.availableFrom}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Amenities</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 border rounded-lg">
                {[
                  'Swimming Pool', 'Gym/Fitness Center', '24/7 Security', 'Garden/Landscaping',
                  'Parking Space', 'Elevator', 'Backup Generator', 'Water Backup',
                  'CCTV Surveillance', 'Gated Community', 'Playground', 'Clubhouse',
                  'WiFi/Internet', 'Air Conditioning', 'Balcony/Terrace', 'Storage Room',
                  'Laundry Room', 'Intercom System', 'Fire Safety', 'Wheelchair Access'
                ].map((amenity) => (
                  <div key={amenity} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={`amenity-${amenity.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}`}
                      className="w-4 h-4"
                      checked={formData.amenities.includes(amenity)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormData({
                            ...formData,
                            amenities: [...formData.amenities, amenity]
                          });
                        } else {
                          setFormData({
                            ...formData,
                            amenities: formData.amenities.filter(item => item !== amenity)
                          });
                        }
                      }}
                    />
                    <label 
                      htmlFor={`amenity-${amenity.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}`}
                      className="text-sm cursor-pointer"
                    >
                      {amenity}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center gap-2">
              <input
                type="number"
                id="regularPrice"
                min="1000"
                max="10000000000"
                required
                className="p-3 border border-gray-300 rounded-lg"
                onChange={handleChange}
                value={formData.regularPrice}
              />
              <div className="flex flex-col items-center">
                <p>Regular price</p>
                {formData.type === "rent" && (
                  <span className="text-xs">(KES / month)</span>
                )}
                {formData.type === "lease" && (
                  <span className="text-xs">(KES / year)</span>
                )}
              </div>
            </div>
            {formData.offer && (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  id="discountPrice"
                  min="0"
                  max="10000000000"
                  required
                  className="p-3 border border-gray-300 rounded-lg"
                  onChange={handleChange}
                  value={formData.discountPrice}
                />
                <div className="flex flex-col items-center">
                  <p>Discounted price</p>

                  {formData.type === "rent" && (
                    <span className="text-xs">(KES / month)</span>
                  )}
                  {formData.type === "lease" && (
                    <span className="text-xs">(KES / year)</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        {/* RIGHT */}
        <div className="flex flex-col flex-1 gap-4">
          <p className="font-semibold">
            Images:
            <span className="font-normal text-gray-600 ml-2">
              The first image will be the cover (max 6)
            </span>
          </p>
          <div className="flex gap-4">
            <input
              onChange={(e) => setFiles(e.target.files)}
              className="p-3 border border-gray-300 rounded w-full"
              type="file"
              id="images"
              accept="image/*"
              multiple
            />
            <button
              type="button"
              disabled={uploading}
              onClick={handleImageSubmit}
              className="p-3 text-green-700 border border-green-700 rounded uppercase hover:shadow-lg disabled:opacity-80"
            >
              {uploading ? "Uploading..." : "Upload"}
            </button>
          </div>
          <p className="text-red-700 text-sm">
            {imageUploadError && imageUploadError}
          </p>
          {formData.imageUrls.length > 0 &&
            formData.imageUrls.map((url, index) => (
              <div
                key={url}
                className="flex justify-between p-3 border items-center"
              >
                <img
                  src={url}
                  alt="listing image"
                  className="w-20 h-20 object-contain rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(index)}
                  className="p-3 text-red-700 rounded-lg uppercase hover:opacity-75"
                >
                  Delete
                </button>
              </div>
            ))}
          <button
            disabled={loading || uploading}
            className="p-3 bg-slate-700 text-white rounded-lg uppercase hover:opacity-95 disabled:opacity-80"
          >
            {loading ? "Creating..." : "Create listing"}
          </button>
          {error && <p className="text-red-700 text-sm">{error}</p>}
        </div>
      </form>
    </main>
  );
}
