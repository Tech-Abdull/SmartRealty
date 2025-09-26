import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import ListingItem from '../components/ListingItem';
import { Link } from 'react-router-dom';
import { FaHeart, FaHome } from 'react-icons/fa';
import { getApiUrl } from '../utils/constants';

export default function Favorites() {
  const { currentUser } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Redirect if user is not authenticated
  useEffect(() => {
    if (currentUser === null) {
      navigate('/sign-in');
      return;
    }
  }, [currentUser, navigate]);

  useEffect(() => {
    if (currentUser) {
      fetchFavorites();
    }
  }, [currentUser]);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(getApiUrl('/api/favorites'), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!res.ok) {
        if (res.status === 401) {
          navigate('/sign-in');
          return;
        }
        throw new Error('Failed to fetch favorites');
      }

      const data = await res.json();
      setFavorites(data);
    } catch (error) {
      console.error('Error fetching favorites:', error);
      setError('Failed to load favorites');
    } finally {
      setLoading(false);
    }
  };

  // Don't render anything if user is null (redirect will handle)
  if (currentUser === null) {
    return null;
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-misty-rose">
        <div className="max-w-6xl mx-auto px-3 py-20">
          <div className="text-center">
            <FaHeart className="mx-auto text-6xl text-old-rose mb-4" />
            <h1 className="text-3xl font-bold text-eggplant mb-4">
              Please Sign In
            </h1>
            <p className="text-rosy-brown mb-8">
              You need to be signed in to view your favorite properties.
            </p>
            <Link
              to="/sign-in"
              className="bg-eggplant text-misty-rose px-6 py-3 rounded-lg hover:bg-opacity-90 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-misty-rose">
        <div className="max-w-6xl mx-auto px-3 py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-eggplant mx-auto"></div>
            <p className="mt-4 text-rosy-brown">Loading your favorites...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-misty-rose">
        <div className="max-w-6xl mx-auto px-3 py-20">
          <div className="text-center">
            <p className="text-red-500 text-lg">{error}</p>
            <button
              onClick={fetchFavorites}
              className="mt-4 bg-eggplant text-misty-rose px-4 py-2 rounded-lg hover:bg-opacity-90"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-misty-rose">
      <div className="max-w-6xl mx-auto px-3 py-20">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-eggplant mb-2 flex items-center gap-3">
            <FaHeart className="text-old-rose" />
            My Favorite Properties
          </h1>
          <p className="text-rosy-brown">
            {favorites.length} {favorites.length === 1 ? 'property' : 'properties'} saved
          </p>
        </div>

        {favorites.length === 0 ? (
          <div className="text-center py-20">
            <FaHome className="mx-auto text-6xl text-dun mb-4" />
            <h2 className="text-2xl font-semibold text-eggplant mb-4">
              No Favorites Yet
            </h2>
            <p className="text-rosy-brown mb-8">
              Start exploring properties and save your favorites by clicking the heart icon.
            </p>
            <Link
              to="/search"
              className="bg-eggplant text-misty-rose px-6 py-3 rounded-lg hover:bg-opacity-90 transition-colors"
            >
              Browse Properties
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((listing) => (
              <ListingItem 
                key={listing._id} 
                listing={listing} 
                onFavoriteChange={fetchFavorites} // Refresh favorites when changed
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}