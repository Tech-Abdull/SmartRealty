import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    avatar:{
      type: String,
      default: "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"
    },
    role: {
      type: String,
      enum: ['client', 'company', 'admin'],
      default: 'client',
    },
    // Company-specific fields
    companyName: {
      type: String,
      required: function() { return this.role === 'company'; }
    },
    companyLicense: {
      type: String,
      required: function() { return this.role === 'company'; }
    },
    companyPhone: {
      type: String,
      required: function() { return this.role === 'company'; }
    },
    companyAddress: {
      type: String,
      required: function() { return this.role === 'company'; }
    },
    // Approval status for companies
    isApproved: {
      type: Boolean,
      default: function() { 
        return this.role === 'admin' || this.role === 'client';
      }
    },
    approvalDate: {
      type: Date
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    // Client features
    favorites: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing'
    }],
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);

export default User;
