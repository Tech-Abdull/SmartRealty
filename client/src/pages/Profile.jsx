import { useSelector } from "react-redux";
import { useRef, useState, useEffect } from "react";
import {
  updateUserStart,
  updateUserSuccess,
  updateUserFailure,
  deleteUserFailure,
  deleteUserStart,
  deleteUserSuccess,
  signOutUserStart,
} from "../redux/user/userSlice";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { getApiUrl } from '../utils/constants';
export default function Profile() {
  const fileRef = useRef(null);
  const { currentUser, loading, error } = useSelector((state) => state.user);
  const [file, setFile] = useState(undefined);
  const [filePerc, setFilePerc] = useState(0);
  const [fileUploadError, setFileUploadError] = useState(false);
  const [formData, setFormData] = useState({});
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [showListingsError, setShowListingsError] = useState(false);
  const [userListings, setUserListings] = useState([]);
  const dispatch = useDispatch();

  useEffect(() => {
    if (file) {
      handleFileUpload(file);
    }
  }, [file]);
  //Handle-Upload
  const handleFileUpload = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);

    try {
      setFilePerc(20);
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: 'POST',
          body: formData,
        }
      );
      
      setFilePerc(60);
      
      if (!response.ok) {
        throw new Error('Upload failed');
      }
      
      const data = await response.json();
      setFilePerc(100);
      setFormData(prev => ({ ...prev, avatar: data.secure_url }));
      setFileUploadError(false);
    } catch (error) {
      console.error('Cloudinary upload failed:', error);
      setFileUploadError(true);
      setFilePerc(0);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };
  //Handle-Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      dispatch(updateUserStart());
      const res = await fetch(getApiUrl(`/api/user/update/${currentUser._id}`), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: 'include',
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(updateUserFailure(data.message));
        return;
      }

      dispatch(updateUserSuccess(data));
      setUpdateSuccess(true);
    } catch (error) {
      dispatch(updateUserFailure(error.message));
    }
  };
  //Delete-User
  const handleDeleteUser = async () => {
    try {
      dispatch(deleteUserStart());
      const res = await fetch(getApiUrl(`/api/user/delete/${currentUser._id}`), {
        method: "DELETE",
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(deleteUserFailure(data.message));
        return;
      }
      dispatch(deleteUserSuccess(data));
    } catch (error) {
      dispatch(deleteUserFailure(error.message));
    }
  };
  //Sign-Out
  const handleSignOut = async () => {
    try {
      dispatch(signOutUserStart());
      const res = await fetch(getApiUrl("/api/auth/signout"), {
        credentials: 'include'
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(deleteUserFailure(data.message));
        return;
      }
      dispatch(deleteUserSuccess(data));
    } catch (error) {
      dispatch(deleteUserFailure(error.message));
    }
  };
  //Show-Listings
  const handleShowListings = async () => {
    try {
      setShowListingsError(false);
      const res = await fetch(getApiUrl(`/api/user/listings/${currentUser._id}`), {
        credentials: 'include'
      });
      const data = await res.json();
      if (data.success === false) {
        setShowListingsError(true);
        return;
      }

      setUserListings(data);
    } catch (error) {
      setShowListingsError(true);
    }
  };
  /* Handle Listing Delete */
  const handleListingDelete = async (listingId) => {
    try {
      const res = await fetch(getApiUrl(`/api/listing/delete/${listingId}`), {
        method: "DELETE",
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success === false) {
        console.log(data.message);
        return;
      }

      setUserListings((prev) =>
        prev.filter((listing) => listing._id !== listingId)
      );
    } catch (error) {
      console.log(error.message);
    }
  };
  return (
    <div className="min-h-screen bg-misty-rose">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Profile Header */}
        <div className="bg-white rounded-2xl shadow-lg border border-dun p-8 mb-8">
          <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8">
            {/* Avatar Section */}
            <div className="flex flex-col items-center">
              <div className="relative group">
                <input
                  onChange={(e) => setFile(e.target.files[0])}
                  type="file"
                  ref={fileRef}
                  hidden
                  accept="image/*"
                />
                <img
                  onClick={() => fileRef.current.click()}
                  src={formData.avatar || currentUser.avatar}
                  alt="profile"
                  className="rounded-full h-32 w-32 object-cover cursor-pointer border-4 border-old-rose group-hover:border-eggplant transition-colors shadow-lg"
                />
                <div className="absolute inset-0 rounded-full bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-opacity flex items-center justify-center cursor-pointer">
                  <span className="text-white opacity-0 group-hover:opacity-100 text-sm font-medium">
                    Change Photo
                  </span>
                </div>
              </div>
              
              {/* Upload Status */}
              <div className="mt-3 text-center">
                {fileUploadError ? (
                  <span className="text-red-500 text-sm">
                    Error: Image must be less than 2 MB
                  </span>
                ) : filePerc > 0 && filePerc < 100 ? (
                  <div className="flex flex-col items-center">
                    <span className="text-rosy-brown text-sm">{`Uploading ${filePerc}%`}</span>
                    <div className="w-20 bg-dun rounded-full h-2 mt-1">
                      <div 
                        className="bg-old-rose h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${filePerc}%` }}
                      ></div>
                    </div>
                  </div>
                ) : filePerc === 100 ? (
                  <span className="text-green-600 text-sm">✓ Image uploaded successfully!</span>
                ) : (
                  <span className="text-rosy-brown text-sm">Click to change photo</span>
                )}
              </div>
            </div>

            {/* Profile Info */}
            <div className="flex-1 w-full">
              <h1 className="text-3xl font-bold text-eggplant mb-2 text-center lg:text-left">
                My Profile
              </h1>
              <p className="text-rosy-brown mb-4 text-center lg:text-left">
                Manage your account settings and property listings
              </p>

              {/* Role Information */}
              <div className="mb-6 p-4 bg-misty-rose rounded-lg border border-dun">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm text-rosy-brown">Account Type:</span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        currentUser.role === 'admin' ? 'bg-red-100 text-red-800' :
                        currentUser.role === 'company' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {currentUser.role === 'admin' ? 'Administrator' :
                         currentUser.role === 'company' ? 'Real Estate Company' :
                         'Client'}
                      </span>
                      {currentUser.role === 'company' && (
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          currentUser.isApproved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {currentUser.isApproved ? 'Approved' : 'Pending Approval'}
                        </span>
                      )}
                    </div>
                  </div>
                  {currentUser.role === 'company' && currentUser.companyName && (
                    <div className="text-right">
                      <span className="text-sm text-rosy-brown">Company:</span>
                      <div className="text-eggplant font-medium">{currentUser.companyName}</div>
                    </div>
                  )}
                </div>
                {currentUser.role === 'company' && !currentUser.isApproved && (
                  <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-yellow-800 text-sm">
                      ⏳ Your company registration is pending admin approval. 
                      You'll be able to create property listings once approved.
                    </p>
                  </div>
                )}
                {currentUser.role === 'client' && (
                  <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-blue-800 text-sm">
                      🏠 As a client, you can search for properties, save favorites, and contact real estate companies. 
                      If you're a real estate company, you can <Link to="/company-signup" className="underline font-medium">register for a company account</Link> to list properties.
                    </p>
                  </div>
                )}
              </div>

              {/* Profile Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-eggplant font-medium mb-2">Username</label>
                    <input
                      type="text"
                      placeholder="Enter username"
                      defaultValue={currentUser.username}
                      id="username"
                      className="w-full border border-dun bg-white p-4 rounded-lg focus:outline-none focus:border-old-rose focus:ring-2 focus:ring-old-rose/20 transition-colors text-eggplant"
                      onChange={handleChange}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-eggplant font-medium mb-2">Email</label>
                    <input
                      type="email"
                      placeholder="Enter email"
                      id="email"
                      defaultValue={currentUser.email}
                      className="w-full border border-dun bg-white p-4 rounded-lg focus:outline-none focus:border-old-rose focus:ring-2 focus:ring-old-rose/20 transition-colors text-eggplant"
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-eggplant font-medium mb-2">Password</label>
                  <input
                    type="password"
                    placeholder="Enter new password (leave blank to keep current)"
                    onChange={handleChange}
                    id="password"
                    className="w-full border border-dun bg-white p-4 rounded-lg focus:outline-none focus:border-old-rose focus:ring-2 focus:ring-old-rose/20 transition-colors text-eggplant"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    disabled={loading}
                    className="flex-1 bg-eggplant text-misty-rose px-6 py-3 rounded-lg font-medium hover:bg-old-rose disabled:opacity-50 transition-colors"
                  >
                    {loading ? "Updating..." : "Update Profile"}
                  </button>
                  
                  {/* Create Listing Button - Only for approved companies */}
                  {currentUser && currentUser.role === 'company' && currentUser.isApproved && (
                    <Link
                      className="flex-1 bg-old-rose text-misty-rose px-6 py-3 rounded-lg font-medium text-center hover:bg-eggplant transition-colors"
                      to={"/create-listing"}
                    >
                      Create New Listing
                    </Link>
                  )}
                  
                  {/* Show message for pending companies */}
                  {currentUser && currentUser.role === 'company' && !currentUser.isApproved && (
                    <div className="flex-1 bg-yellow-100 text-yellow-800 px-6 py-3 rounded-lg font-medium text-center border border-yellow-300">
                      Approval Pending
                    </div>
                  )}
                </div>
              </form>

              {/* Status Messages */}
              {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}
              
              {updateSuccess && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-600 text-sm">✓ Profile updated successfully!</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Account Actions */}
        <div className="bg-white rounded-2xl shadow-lg border border-dun p-6 mb-8">
          <h3 className="text-xl font-semibold text-eggplant mb-4">Account Actions</h3>
          <div className="flex flex-col sm:flex-row gap-4">
            <button 
              onClick={handleShowListings} 
              className="flex-1 bg-misty-rose text-eggplant px-6 py-3 rounded-lg font-medium border border-dun hover:bg-dun transition-colors"
            >
              {userListings.length > 0 ? 'Refresh Listings' : 'Show My Listings'}
            </button>
            
            <button 
              onClick={handleSignOut} 
              className="bg-rosy-brown text-white px-6 py-3 rounded-lg font-medium hover:bg-eggplant transition-colors"
            >
              Sign Out
            </button>
            
            <button 
              onClick={handleDeleteUser} 
              className="bg-red-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-red-600 transition-colors"
            >
              Delete Account
            </button>
          </div>
          
          {showListingsError && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">Error loading listings. Please try again.</p>
            </div>
          )}
        </div>

        {/* Listings Section */}
        {userListings && userListings.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg border border-dun p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-eggplant">
                My Listings ({userListings.length})
              </h2>
              {/* Add New Button - Only for approved companies */}
              {currentUser && currentUser.role === 'company' && currentUser.isApproved && (
                <Link
                  to="/create-listing"
                  className="bg-old-rose text-misty-rose px-4 py-2 rounded-lg font-medium hover:bg-eggplant transition-colors"
                >
                  + Add New
                </Link>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userListings.map((listing) => (
                <div
                  key={listing._id}
                  className="border border-dun rounded-xl overflow-hidden hover:shadow-lg transition-shadow bg-misty-rose"
                >
                  <Link to={`/listing/${listing._id}`}>
                    <img
                      src={listing.imageUrls[0]}
                      alt="listing cover"
                      className="w-full h-48 object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </Link>
                  
                  <div className="p-4">
                    <Link to={`/listing/${listing._id}`}>
                      <h3 className="font-semibold text-eggplant hover:text-old-rose transition-colors mb-2 truncate">
                        {listing.name}
                      </h3>
                    </Link>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-rosy-brown">
                        {listing.type === 'rent' ? 'For Rent' : 'For Sale'}
                      </span>
                      
                      <div className="flex gap-2">
                        <Link to={`/update-listing/${listing._id}`}>
                          <button className="bg-eggplant text-misty-rose px-3 py-1 rounded text-sm hover:bg-old-rose transition-colors">
                            Edit
                          </button>
                        </Link>
                        
                        <button
                          onClick={() => handleListingDelete(listing._id)}
                          className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
