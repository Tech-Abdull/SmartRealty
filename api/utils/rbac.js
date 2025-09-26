import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import { errorHandler } from './error.js';

// Middleware to verify JWT token and extract user info
export const verifyToken = (req, res, next) => {
  const token = req.cookies.access_token;

  if (!token) return next(errorHandler(401, 'Unauthorized'));

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return next(errorHandler(403, 'Forbidden'));

    req.user = user;
    next();
  });
};

// Middleware to check if user has specific role
export const requireRole = (roles) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return next(errorHandler(401, 'Authentication required'));
      }

      const user = await User.findById(req.user.id);
      if (!user) {
        return next(errorHandler(404, 'User not found'));
      }

      // Check if user role is in allowed roles
      if (!roles.includes(user.role)) {
        return next(errorHandler(403, 'Access denied. Insufficient permissions.'));
      }

      // For company role, check approval status
      if (user.role === 'company' && !user.isApproved) {
        return next(errorHandler(403, 'Company not approved. Please wait for admin approval.'));
      }

      req.userRole = user.role;
      req.userApproved = user.isApproved;
      next();
    } catch (error) {
      next(error);
    }
  };
};

// Middleware specifically for admin access
export const requireAdmin = requireRole(['admin']);

// Middleware for approved companies only
export const requireApprovedCompany = requireRole(['company']);

// Middleware for clients and companies
export const requireUser = requireRole(['client', 'company', 'admin']);

// Middleware to check if user can manage listings (approved companies and admins)
export const canManageListings = async (req, res, next) => {
  try {
    if (!req.user) {
      return next(errorHandler(401, 'Authentication required'));
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return next(errorHandler(404, 'User not found'));
    }

    // Admins can manage all listings
    if (user.role === 'admin') {
      req.userRole = user.role;
      return next();
    }

    // Companies must be approved to manage listings
    if (user.role === 'company' && user.isApproved) {
      req.userRole = user.role;
      return next();
    }

    return next(errorHandler(403, 'Only approved real estate companies can manage listings'));
  } catch (error) {
    next(error);
  }
};

// Middleware to check if user owns resource or is admin
export const requireOwnershipOrAdmin = (resourceUserField = 'userRef') => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return next(errorHandler(401, 'Authentication required'));
      }

      const user = await User.findById(req.user.id);
      if (!user) {
        return next(errorHandler(404, 'User not found'));
      }

      // Admins can access everything
      if (user.role === 'admin') {
        req.userRole = user.role;
        return next();
      }

      // Store user info for resource ownership check
      req.userRole = user.role;
      req.userId = user._id.toString();
      next();
    } catch (error) {
      next(error);
    }
  };
};