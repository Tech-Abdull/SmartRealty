import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { FaCalendar, FaClock, FaMapMarkerAlt, FaPhone, FaEnvelope, FaCheck, FaTimes, FaEye } from 'react-icons/fa';
import { getApiUrl } from '../utils/constants';

export default function Appointments() {
  const { currentUser } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('client'); // 'client' or 'owner'

  // Redirect if user is not authenticated
  useEffect(() => {
    if (currentUser === null) {
      navigate('/sign-in');
      return;
    }
  }, [currentUser, navigate]);

  useEffect(() => {
    if (currentUser) {
      fetchAppointments();
    }
  }, [currentUser, activeTab]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError(null);
      const endpoint = activeTab === 'client' ? '/api/appointments/client' : '/api/appointments/owner';
      
      const res = await fetch(getApiUrl(endpoint), {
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
        throw new Error('Failed to fetch appointments');
      }

      const data = await res.json();
      setAppointments(data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      setError('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (appointmentId, status, cancelReason = '') => {
    try {
      const res = await fetch(getApiUrl(`/api/appointments/status/${appointmentId}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ status, cancelReason }),
      });

      if (res.status === 401) {
        navigate('/sign-in');
        return;
      }

      if (res.ok) {
        fetchAppointments(); // Refresh the list
      } else {
        throw new Error('Failed to update appointment');
      }
    } catch (error) {
      console.error('Error updating appointment:', error);
      alert('Failed to update appointment');
    }
  };

  // Don't render anything if user is null (redirect will handle)
  if (currentUser === null) {
    return null;
  }

  const getStatusBadge = (status) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
    switch (status) {
      case 'pending':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'confirmed':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'cancelled':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'completed':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-KE', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-misty-rose">
        <div className="max-w-6xl mx-auto px-3 py-20">
          <div className="text-center">
            <FaCalendar className="mx-auto text-6xl text-old-rose mb-4" />
            <h1 className="text-3xl font-bold text-eggplant mb-4">
              Please Sign In
            </h1>
            <p className="text-rosy-brown mb-8">
              You need to be signed in to view your appointments.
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

  return (
    <div className="min-h-screen bg-misty-rose">
      <div className="max-w-6xl mx-auto px-3 py-20">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-eggplant mb-2 flex items-center gap-3">
            <FaCalendar className="text-old-rose" />
            My Appointments
          </h1>
          
          {/* Tab Navigation */}
          <div className="flex gap-4 mt-6">
            <button
              onClick={() => setActiveTab('client')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'client'
                  ? 'bg-eggplant text-misty-rose'
                  : 'bg-white text-eggplant border border-eggplant hover:bg-eggplant hover:text-misty-rose'
              }`}
            >
              My Bookings
            </button>
            {(currentUser.role === 'company' || currentUser.role === 'admin') && (
              <button
                onClick={() => setActiveTab('owner')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'owner'
                    ? 'bg-eggplant text-misty-rose'
                    : 'bg-white text-eggplant border border-eggplant hover:bg-eggplant hover:text-misty-rose'
                }`}
              >
                Property Appointments
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-eggplant mx-auto"></div>
            <p className="mt-4 text-rosy-brown">Loading appointments...</p>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-red-500 text-lg">{error}</p>
            <button
              onClick={fetchAppointments}
              className="mt-4 bg-eggplant text-misty-rose px-4 py-2 rounded-lg hover:bg-opacity-90"
            >
              Try Again
            </button>
          </div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-20">
            <FaCalendar className="mx-auto text-6xl text-dun mb-4" />
            <h2 className="text-2xl font-semibold text-eggplant mb-4">
              No Appointments Yet
            </h2>
            <p className="text-rosy-brown mb-8">
              {activeTab === 'client' 
                ? "You haven't booked any property viewings yet."
                : "No one has booked appointments for your properties yet."
              }
            </p>
            {activeTab === 'client' && (
              <Link
                to="/search"
                className="bg-eggplant text-misty-rose px-6 py-3 rounded-lg hover:bg-opacity-90 transition-colors"
              >
                Browse Properties
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {appointments.map((appointment) => (
              <div
                key={appointment._id}
                className="bg-white rounded-lg shadow-md p-6 border-l-4 border-old-rose"
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-4">
                      {appointment.listing?.imageUrls?.[0] && (
                        <img
                          src={appointment.listing.imageUrls[0]}
                          alt={appointment.listing.name}
                          className="w-20 h-20 object-cover rounded-lg"
                        />
                      )}
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-eggplant mb-2">
                          {appointment.listing?.name || 'Property'}
                        </h3>
                        <p className="text-rosy-brown flex items-center gap-2 mb-2">
                          <FaMapMarkerAlt className="text-old-rose" />
                          {appointment.listing?.address}, {appointment.listing?.city}
                        </p>
                        <div className="flex flex-wrap gap-4 text-sm text-rosy-brown">
                          <span className="flex items-center gap-1">
                            <FaCalendar className="text-old-rose" />
                            {formatDate(appointment.appointmentDate)}
                          </span>
                          <span className="flex items-center gap-1">
                            <FaClock className="text-old-rose" />
                            {appointment.timeSlot}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {activeTab === 'owner' && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <h4 className="font-medium text-eggplant mb-2">Client Details:</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                          <span className="flex items-center gap-1">
                            <FaPhone className="text-old-rose" />
                            {appointment.clientPhone}
                          </span>
                          <span className="flex items-center gap-1">
                            <FaEnvelope className="text-old-rose" />
                            {appointment.clientEmail}
                          </span>
                          <span>Name: {appointment.clientName}</span>
                        </div>
                        {appointment.message && (
                          <div className="mt-2">
                            <strong>Message:</strong> {appointment.message}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-col items-end gap-3">
                    <span className={getStatusBadge(appointment.status)}>
                      {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                    </span>
                    
                    <div className="flex gap-2">
                      <Link
                        to={`/listing/${appointment.listing?._id}`}
                        className="flex items-center gap-1 px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                      >
                        <FaEye /> View Property
                      </Link>
                      
                      {activeTab === 'owner' && appointment.status === 'pending' && (
                        <>
                          <button
                            onClick={() => updateAppointmentStatus(appointment._id, 'confirmed')}
                            className="flex items-center gap-1 px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                          >
                            <FaCheck /> Confirm
                          </button>
                          <button
                            onClick={() => {
                              const reason = prompt('Reason for cancellation (optional):');
                              updateAppointmentStatus(appointment._id, 'cancelled', reason || '');
                            }}
                            className="flex items-center gap-1 px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                          >
                            <FaTimes /> Cancel
                          </button>
                        </>
                      )}
                      
                      {activeTab === 'client' && appointment.status === 'pending' && (
                        <button
                          onClick={() => {
                            const reason = prompt('Reason for cancellation (optional):');
                            updateAppointmentStatus(appointment._id, 'cancelled', reason || '');
                          }}
                          className="flex items-center gap-1 px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                        >
                          <FaTimes /> Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}