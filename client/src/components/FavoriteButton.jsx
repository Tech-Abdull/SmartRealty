import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { getApiUrl } from '../utils/constants';

export default function FavoriteButton({ listingId, className = "", onToggle }) {
  const { currentUser } = useSelector((state) => state.user);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentUser && listingId) {
      checkFavoriteStatus();
    }
  }, [currentUser, listingId]);

  const checkFavoriteStatus = async () => {
    try {
      const res = await fetch(getApiUrl(`/api/favorites/check/${listingId}`), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (res.ok) {
        const data = await res.json();
        setIsFavorite(data.isFavorite);
      }
    } catch (error) {
      console.error('Error checking favorite status:', error);
    }
  };

  const toggleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!currentUser) {
      alert('Please sign in to save favorites');
      return;
    }

    setLoading(true);
    try {
      const endpoint = isFavorite 
        ? `/api/favorites/remove/${listingId}`
        : `/api/favorites/add/${listingId}`;
      
      const method = isFavorite ? 'DELETE' : 'POST';

      const res = await fetch(getApiUrl(endpoint), {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (res.ok) {
        setIsFavorite(!isFavorite);
        if (onToggle) {
          onToggle(); // Call the callback to refresh parent component
        }
      } else {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to update favorite');
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      alert(error.message || 'Failed to update favorite');
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) {
    return null; // Don't show favorite button if user is not logged in
  }

  return (
    <button
      onClick={toggleFavorite}
      disabled={loading}
      className={`p-2 rounded-full transition-all duration-200 ${
        isFavorite 
          ? 'bg-red-500 text-white hover:bg-red-600' 
          : 'bg-white text-red-500 hover:bg-red-50 border border-red-500'
      } ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'} ${className}`}
      title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      {loading ? (
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
      ) : isFavorite ? (
        <FaHeart className="text-sm" />
      ) : (
        <FaRegHeart className="text-sm" />
      )}
    </button>
  );
}