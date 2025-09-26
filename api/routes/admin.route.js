import express from 'express';
import {
  getPendingCompanies,
  getApprovedCompanies,
  approveCompany,
  rejectCompany,
  getAllUsers,
  deleteUser,
  updateUserRole,
  getPlatformStats
} from '../controllers/admin.controller.js';
import { verifyToken, requireAdmin } from '../utils/rbac.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(verifyToken);
router.use(requireAdmin);

// Company management routes
router.get('/companies/pending', getPendingCompanies);
router.get('/companies/approved', getApprovedCompanies);
router.put('/companies/:companyId/approve', approveCompany);
router.put('/companies/:companyId/reject', rejectCompany);

// User management routes
router.get('/users', getAllUsers);
router.delete('/users/:userId', deleteUser);
router.put('/users/:userId/role', updateUserRole);

// Platform statistics
router.get('/stats', getPlatformStats);

export default router;