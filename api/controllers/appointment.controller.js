import Appointment from "../models/appointment.model.js";
import Listing from "../models/listing.model.js";
import User from "../models/user.model.js";
import { errorHandler } from "../utils/error.js";

// Book appointment
export const bookAppointment = async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const { appointmentDate, timeSlot, clientName, clientPhone, clientEmail, message } = req.body;
    const clientId = req.userId;

    // Check if listing exists
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return next(errorHandler(404, "Listing not found"));
    }

    // Get listing owner
    const owner = await User.findById(listing.userRef);
    if (!owner) {
      return next(errorHandler(404, "Property owner not found"));
    }

    // Check if appointment date is in the future
    const appointmentDateTime = new Date(appointmentDate);
    if (appointmentDateTime <= new Date()) {
      return next(errorHandler(400, "Appointment date must be in the future"));
    }

    // Check if time slot is available
    const existingAppointment = await Appointment.findOne({
      listing: listingId,
      appointmentDate: appointmentDateTime,
      timeSlot,
      status: { $in: ['pending', 'confirmed'] }
    });

    if (existingAppointment) {
      return next(errorHandler(400, "Time slot already booked"));
    }

    // Create appointment
    const appointment = new Appointment({
      listing: listingId,
      client: clientId,
      owner: listing.userRef,
      appointmentDate: appointmentDateTime,
      timeSlot,
      clientName,
      clientPhone,
      clientEmail,
      message
    });

    await appointment.save();

    // Populate the appointment with listing and client details
    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('listing', 'name address city')
      .populate('client', 'username email')
      .populate('owner', 'username email companyName');

    res.status(201).json(populatedAppointment);
  } catch (error) {
    if (error.code === 11000) {
      return next(errorHandler(400, "You already have an appointment for this time slot"));
    }
    next(error);
  }
};

// Get client's appointments
export const getClientAppointments = async (req, res, next) => {
  try {
    const clientId = req.userId;

    const appointments = await Appointment.find({ client: clientId })
      .populate('listing', 'name address city imageUrls')
      .populate('owner', 'username email companyName')
      .sort({ appointmentDate: 1 });

    res.status(200).json(appointments);
  } catch (error) {
    next(error);
  }
};

// Get owner's appointments (for property owners)
export const getOwnerAppointments = async (req, res, next) => {
  try {
    const ownerId = req.userId;

    const appointments = await Appointment.find({ owner: ownerId })
      .populate('listing', 'name address city imageUrls')
      .populate('client', 'username email')
      .sort({ appointmentDate: 1 });

    res.status(200).json(appointments);
  } catch (error) {
    next(error);
  }
};

// Update appointment status
export const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;
    const { status, cancelReason } = req.body;
    const userId = req.userId;

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return next(errorHandler(404, "Appointment not found"));
    }

    // Check if user is authorized (owner can confirm/cancel, client can cancel)
    if (appointment.owner.toString() !== userId && appointment.client.toString() !== userId) {
      return next(errorHandler(403, "Not authorized to update this appointment"));
    }

    // Update appointment
    const updates = { status };
    
    if (status === 'confirmed') {
      updates.confirmedAt = new Date();
    } else if (status === 'cancelled') {
      updates.cancelledAt = new Date();
      if (cancelReason) {
        updates.cancelReason = cancelReason;
      }
    }

    const updatedAppointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      updates,
      { new: true }
    ).populate('listing', 'name address city')
     .populate('client', 'username email')
     .populate('owner', 'username email companyName');

    res.status(200).json(updatedAppointment);
  } catch (error) {
    next(error);
  }
};

// Get available time slots for a date
export const getAvailableTimeSlots = async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const { date } = req.query;

    if (!date) {
      return next(errorHandler(400, "Date is required"));
    }

    const appointmentDate = new Date(date);
    
    // Check if date is in the future
    if (appointmentDate <= new Date()) {
      return next(errorHandler(400, "Date must be in the future"));
    }

    // Get all booked time slots for this date
    const bookedAppointments = await Appointment.find({
      listing: listingId,
      appointmentDate,
      status: { $in: ['pending', 'confirmed'] }
    }).select('timeSlot');

    const bookedSlots = bookedAppointments.map(apt => apt.timeSlot);
    
    // All available time slots
    const allTimeSlots = ['09:00-10:00', '10:00-11:00', '11:00-12:00', '14:00-15:00', '15:00-16:00', '16:00-17:00'];
    
    // Filter out booked slots
    const availableSlots = allTimeSlots.filter(slot => !bookedSlots.includes(slot));

    res.status(200).json({ availableSlots });
  } catch (error) {
    next(error);
  }
};