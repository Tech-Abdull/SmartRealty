import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { FaCalendar, FaClock, FaTimes } from 'react-icons/fa';
import { getApiUrl } from '../utils/constants';

export default function BookAppointment({ listing, isOpen, onClose, onSuccess }) {
  const { currentUser } = useSelector((state) => state.user);
  const [formData, setFormData] = useState({
    appointmentDate: '',
    timeSlot: '',
    clientName: currentUser?.username || '',
    clientPhone: '',
    clientEmail: currentUser?.email || '',
    message: ''
  });
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Get tomorrow as minimum date
  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  useEffect(() => {
    if (formData.appointmentDate) {
      fetchAvailableSlots();
    }
  }, [formData.appointmentDate]);

  const fetchAvailableSlots = async () => {
    try {
      const res = await fetch(
        getApiUrl(`/api/appointments/available-slots/${listing._id}?date=${formData.appointmentDate}`),
        { credentials: 'include' }
      );
      
      if (res.ok) {
        const data = await res.json();
        setAvailableSlots(data.availableSlots);
      }
    } catch (error) {
      console.error('Error fetching available slots:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(getApiUrl(`/api/appointments/book/${listing._id}`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (res.ok) {
        onSuccess && onSuccess(data);
        onClose();
        // Reset form
        setFormData({
          appointmentDate: '',
          timeSlot: '',
          clientName: currentUser?.username || '',
          clientPhone: '',
          clientEmail: currentUser?.email || '',
          message: ''
        });
      } else {
        if (res.status === 401) {
          setError('Please sign in to book appointments');
          setTimeout(() => {
            window.location.href = '/sign-in';
          }, 2000);
          return;
        }
        setError(data.message || 'Failed to book appointment');
      }
    } catch (error) {
      console.error('Error booking appointment:', error);
      setError('Failed to book appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-screen overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-eggplant flex items-center gap-2">
              <FaCalendar className="text-old-rose" />
              Book Viewing
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 p-1"
            >
              <FaTimes size={20} />
            </button>
          </div>

          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-eggplant">{listing.name}</h3>
            <p className="text-sm text-rosy-brown">{listing.address}, {listing.city}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="appointmentDate" className="block text-sm font-medium text-eggplant mb-1">
                Preferred Date *
              </label>
              <input
                type="date"
                id="appointmentDate"
                min={getTomorrowDate()}
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-old-rose focus:border-old-rose"
                value={formData.appointmentDate}
                onChange={handleChange}
              />
            </div>

            {formData.appointmentDate && (
              <div>
                <label htmlFor="timeSlot" className="block text-sm font-medium text-eggplant mb-1">
                  Available Time Slots *
                </label>
                <select
                  id="timeSlot"
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-old-rose focus:border-old-rose"
                  value={formData.timeSlot}
                  onChange={handleChange}
                >
                  <option value="">Select a time slot</option>
                  {availableSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
                {availableSlots.length === 0 && (
                  <p className="text-sm text-red-500 mt-1">
                    No available slots for this date. Please choose another date.
                  </p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="clientName" className="block text-sm font-medium text-eggplant mb-1">
                Full Name *
              </label>
              <input
                type="text"
                id="clientName"
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-old-rose focus:border-old-rose"
                value={formData.clientName}
                onChange={handleChange}
              />
            </div>

            <div>
              <label htmlFor="clientPhone" className="block text-sm font-medium text-eggplant mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                id="clientPhone"
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-old-rose focus:border-old-rose"
                value={formData.clientPhone}
                onChange={handleChange}
                placeholder="+254 xxx xxx xxx"
              />
            </div>

            <div>
              <label htmlFor="clientEmail" className="block text-sm font-medium text-eggplant mb-1">
                Email Address *
              </label>
              <input
                type="email"
                id="clientEmail"
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-old-rose focus:border-old-rose"
                value={formData.clientEmail}
                onChange={handleChange}
              />
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium text-eggplant mb-1">
                Message (Optional)
              </label>
              <textarea
                id="message"
                rows="3"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-old-rose focus:border-old-rose"
                value={formData.message}
                onChange={handleChange}
                placeholder="Any specific requirements or questions..."
              />
            </div>

            {error && (
              <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || availableSlots.length === 0}
                className="flex-1 px-4 py-3 bg-eggplant text-misty-rose rounded-lg hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Booking...' : 'Book Appointment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}