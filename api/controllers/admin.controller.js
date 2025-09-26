import User from '../models/user.model.js';
import { errorHandler } from '../utils/error.js';

// Get all pending company registrations
export const getPendingCompanies = async (req, res, next) => {
  try {
    const pendingCompanies = await User.find({
      role: 'company',
      isApproved: false
    }).select('-password');

    res.status(200).json(pendingCompanies);
  } catch (error) {
    next(error);
  }
};

// Get all approved companies
export const getApprovedCompanies = async (req, res, next) => {
  try {
    const approvedCompanies = await User.find({
      role: 'company',
      isApproved: true
    }).select('-password').populate('approvedBy', 'username email');

    res.status(200).json(approvedCompanies);
  } catch (error) {
    next(error);
  }
};

// Approve a company
export const approveCompany = async (req, res, next) => {
  try {
    const { companyId } = req.params;
    const adminId = req.user.id;

    const company = await User.findById(companyId);
    if (!company) {
      return next(errorHandler(404, 'Company not found'));
    }

    if (company.role !== 'company') {
      return next(errorHandler(400, 'User is not a company'));
    }

    if (company.isApproved) {
      return next(errorHandler(400, 'Company is already approved'));
    }

    company.isApproved = true;
    company.approvalDate = new Date();
    company.approvedBy = adminId;

    await company.save();

    const updatedCompany = await User.findById(companyId)
      .select('-password')
      .populate('approvedBy', 'username email');

    res.status(200).json({
      message: 'Company approved successfully',
      company: updatedCompany
    });
  } catch (error) {
    next(error);
  }
};

// Reject/Revoke company approval
export const rejectCompany = async (req, res, next) => {
  try {
    const { companyId } = req.params;
    const { reason } = req.body;

    const company = await User.findById(companyId);
    if (!company) {
      return next(errorHandler(404, 'Company not found'));
    }

    if (company.role !== 'company') {
      return next(errorHandler(400, 'User is not a company'));
    }

    company.isApproved = false;
    company.approvalDate = null;
    company.approvedBy = null;
    company.rejectionReason = reason;

    await company.save();

    res.status(200).json({
      message: 'Company approval revoked successfully',
      company: await User.findById(companyId).select('-password')
    });
  } catch (error) {
    next(error);
  }
};

// Get all users with their roles
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({})
      .select('-password')
      .populate('approvedBy', 'username email')
      .sort({ createdAt: -1 });

    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

// Delete a user (admin only)
export const deleteUser = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return next(errorHandler(404, 'User not found'));
    }

    // Prevent deletion of other admins
    if (user.role === 'admin') {
      return next(errorHandler(403, 'Cannot delete admin users'));
    }

    await User.findByIdAndDelete(userId);

    res.status(200).json({
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Update user role (admin only)
export const updateUserRole = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    const allowedRoles = ['client', 'company', 'admin'];
    if (!allowedRoles.includes(role)) {
      return next(errorHandler(400, 'Invalid role'));
    }

    const user = await User.findById(userId);
    if (!user) {
      return next(errorHandler(404, 'User not found'));
    }

    // Reset approval status if changing to company
    if (role === 'company' && user.role !== 'company') {
      user.isApproved = false;
      user.approvalDate = null;
      user.approvedBy = null;
    }

    user.role = role;
    await user.save();

    const updatedUser = await User.findById(userId).select('-password');

    res.status(200).json({
      message: 'User role updated successfully',
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
};

// Get platform statistics
export const getPlatformStats = async (req, res, next) => {
  try {
    const stats = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    const pendingCompanies = await User.countDocuments({
      role: 'company',
      isApproved: false
    });

    const approvedCompanies = await User.countDocuments({
      role: 'company',
      isApproved: true
    });

    const formattedStats = {
      totalUsers: await User.countDocuments(),
      roleBreakdown: stats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {}),
      pendingCompanies,
      approvedCompanies
    };

    res.status(200).json(formattedStats);
  } catch (error) {
    next(error);
  }
};