import { FaSearch, FaHome, FaInfoCircle, FaUser, FaBars, FaTimes, FaCog, FaPlus, FaHeart, FaCalendar } from "react-icons/fa";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import logo from "../../logo_sr.png";

export default function Header() {
  const { currentUser } = useSelector((state) => state.user);
  const [searchTerm, setSearchTerm] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = (e) => {
    e.preventDefault();
    const urlParams = new URLSearchParams(window.location.search);
    urlParams.set("searchTerm", searchTerm);
    const searchQuery = urlParams.toString();
    navigate(`/search?${searchQuery}`);
    setIsMenuOpen(false);
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const searchTermFromUrl = urlParams.get("searchTerm");
    if (searchTermFromUrl) {
      setSearchTerm(searchTermFromUrl);
    }
  }, [location.search]);

  const isActive = (path) => location.pathname === path;

  return (
    <header className="bg-white shadow-lg border-b border-dun sticky top-0 z-50">
      <div className="flex justify-between items-center max-w-7xl mx-auto px-4 py-3">
        {/* Logo */}
        <Link to="/" className="flex items-center group">
          <div className="border-gradient-to-r from-eggplant to-old-rose p-2 rounded-lg mr-3">
            <img src={logo} alt="SmartRealty Logo" className="h-6 w-6 object-contain" />
          </div>
          <h1 className="font-bold text-xl lg:text-2xl">
            <span className="text-eggplant group-hover:text-old-rose transition-colors">Smart</span>
            <span className="text-old-rose group-hover:text-eggplant transition-colors">Realty</span>
          </h1>
        </Link>

        {/* Search Bar - Desktop */}
        <form
          onSubmit={handleSubmit}
          className="hidden md:flex bg-misty-rose border border-dun rounded-full px-4 py-2 items-center shadow-sm hover:shadow-md transition-shadow flex-1 max-w-md mx-8"
        >
          <input
            type="text"
            placeholder="Search properties, locations..."
            className="bg-transparent focus:outline-none flex-1 text-eggplant placeholder-rosy-brown text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button 
            type="submit"
            className="ml-2 p-2 bg-old-rose text-misty-rose rounded-full hover:bg-eggplant transition-colors"
          >
            <FaSearch className="text-sm" />
          </button>
        </form>

        {/* Desktop Navigation - Only Home and Favorites visible */}
        <nav className="hidden md:flex items-center space-x-6">
          <Link 
            to="/" 
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all ${
              isActive('/') 
                ? 'bg-old-rose text-misty-rose' 
                : 'text-eggplant hover:bg-misty-rose hover:text-old-rose'
            }`}
          >
            <FaHome className="text-sm" />
            <span className="font-medium">Home</span>
          </Link>

          {/* Favorites - Always visible for logged-in users */}
          {currentUser && (
            <Link 
              to="/favorites" 
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all ${
                isActive('/favorites') 
                  ? 'bg-old-rose text-misty-rose' 
                  : 'text-eggplant hover:bg-misty-rose hover:text-old-rose'
              }`}
            >
              <FaHeart className="text-sm" />
              <span className="font-medium">Favorites</span>
            </Link>
          )}
        </nav>

        {/* Hamburger Menu Button - Always visible */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="p-2 text-eggplant hover:text-old-rose transition-colors"
        >
          {isMenuOpen ? <FaTimes className="text-xl" /> : <FaBars className="text-xl" />}
        </button>
      </div>

      {/* Hamburger Menu - Always available */}
      {isMenuOpen && (
        <div className="bg-misty-rose border-t border-dun">
          <div className="px-4 py-3 space-y-3">
            {/* Search in Menu */}
            <form onSubmit={handleSubmit} className="flex bg-white border border-dun rounded-lg p-2">
              <input
                type="text"
                placeholder="Search properties..."
                className="flex-1 bg-transparent focus:outline-none text-eggplant placeholder-rosy-brown text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button 
                type="submit"
                className="ml-2 p-1 bg-old-rose text-misty-rose rounded"
              >
                <FaSearch className="text-sm" />
              </button>
            </form>

            {/* Navigation Links in Menu */}
            <div className="space-y-2">
              <Link 
                to="/about" 
                onClick={() => setIsMenuOpen(false)}
                className={`flex items-center space-x-3 px-3 py-3 rounded-lg transition-all ${
                  isActive('/about') 
                    ? 'bg-old-rose text-misty-rose' 
                    : 'text-eggplant hover:bg-white'
                }`}
              >
                <FaInfoCircle />
                <span className="font-medium">About</span>
              </Link>

              {/* Client Features Links */}
              {currentUser && (
                <Link 
                  to="/appointments" 
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center space-x-3 px-3 py-3 rounded-lg transition-all ${
                    isActive('/appointments') 
                      ? 'bg-old-rose text-misty-rose' 
                      : 'text-eggplant hover:bg-white'
                  }`}
                >
                  <FaCalendar />
                  <span className="font-medium">Appointments</span>
                </Link>
              )}

              {/* Admin Dashboard Link */}
              {currentUser && currentUser.role === 'admin' && (
                <Link 
                  to="/admin-dashboard" 
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center space-x-3 px-3 py-3 rounded-lg transition-all ${
                    isActive('/admin-dashboard') 
                      ? 'bg-old-rose text-misty-rose' 
                      : 'text-eggplant hover:bg-white'
                  }`}
                >
                  <FaCog />
                  <span className="font-medium">Admin Dashboard</span>
                </Link>
              )}

              {/* Create Listing Link for approved companies */}
              {currentUser && currentUser.role === 'company' && currentUser.isApproved && (
                <Link 
                  to="/create-listing" 
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center space-x-3 px-3 py-3 rounded-lg transition-all ${
                    isActive('/create-listing') 
                      ? 'bg-old-rose text-misty-rose' 
                      : 'text-eggplant hover:bg-white'
                  }`}
                >
                  <FaPlus />
                  <span className="font-medium">List Property</span>
                </Link>
              )}

              <Link 
                to="/profile" 
                onClick={() => setIsMenuOpen(false)}
                className={`flex items-center space-x-3 px-3 py-3 rounded-lg transition-all ${
                  isActive('/profile') 
                    ? 'bg-old-rose text-misty-rose' 
                    : 'text-eggplant hover:bg-white'
                }`}
              >
                {currentUser ? (
                  <>
                    <img
                      className="rounded-full h-6 w-6 object-cover border-2 border-current"
                      src={currentUser.avatar}
                      alt="profile"
                    />
                    <span className="font-medium">Profile</span>
                  </>
                ) : (
                  <>
                    <FaUser />
                    <span className="font-medium">Sign In</span>
                  </>
                )}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
