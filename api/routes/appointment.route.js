import express from 'express';
import { verifyToken } from '../utils/verifyUser.js';
import { 
  bookAppointment,
  getClientAppointments,
  getOwnerAppointments,
  updateAppointmentStatus,
  getAvailableTimeSlots
} from '../controllers/appointment.controller.js';

const router = express.Router();

router.post('/book/:listingId', verifyToken, bookAppointment);
router.get('/client', verifyToken, getClientAppointments);
router.get('/owner', verifyToken, getOwnerAppointments);
router.put('/status/:appointmentId', verifyToken, updateAppointmentStatus);
router.get('/available-slots/:listingId', getAvailableTimeSlots);

export default router;