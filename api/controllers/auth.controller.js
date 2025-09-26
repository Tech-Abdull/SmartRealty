import User from "../models/user.model.js";
import bcryptjs from "bcryptjs";
import { errorHandler } from "../utils/error.js";
import jwt from "jsonwebtoken";

//Sign-Up
export const signup = async (req, res, next) => {
  const { username, email, password, role } = req.body;
  
  // Validate role
  const allowedRoles = ['client', 'company'];
  if (role && !allowedRoles.includes(role)) {
    return next(errorHandler(400, 'Invalid role specified'));
  }

  const hashedPassword = bcryptjs.hashSync(password, 10);
  const newUser = new User({ 
    username, 
    email, 
    password: hashedPassword,
    role: role || 'client'
  });
  
  try {
    await newUser.save();
    res.status(201).json("User Created Successfully!");
  } catch (error) {
    next(error);
  }
};

//Company Sign-Up
export const companySignup = async (req, res, next) => {
  const { 
    username, 
    email, 
    password, 
    companyName, 
    companyLicense, 
    companyPhone, 
    companyAddress 
  } = req.body;

  // Validate required company fields
  if (!companyName || !companyLicense || !companyPhone || !companyAddress) {
    return next(errorHandler(400, 'All company details are required'));
  }

  const hashedPassword = bcryptjs.hashSync(password, 10);
  const newCompany = new User({ 
    username, 
    email, 
    password: hashedPassword,
    role: 'company',
    companyName,
    companyLicense,
    companyPhone,
    companyAddress,
    isApproved: false // Companies need admin approval
  });
  
  try {
    await newCompany.save();
    res.status(201).json({
      message: "Company registration submitted successfully! Please wait for admin approval.",
      requiresApproval: true
    });
  } catch (error) {
    next(error);
  }
};

//Sign-In
export const signin = async (req, res, next) => {
  const { email, password } = req.body;
  try {
    const validUser = await User.findOne({ email });
    if (!validUser) return next(errorHandler(404, "User Not Found!"));
    const validPassword = bcryptjs.compareSync(password, validUser.password);
    if (!validPassword) return next(errorHandler(401, "Wrong credentials!"));
    const token = jwt.sign({ id: validUser._id }, process.env.JWT_SECRET);
    const { password: pass, ...rest } = validUser._doc;
    res
      .cookie("access_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      })
      .status(200)
      .json(rest);
  } catch (error) {
    next(error);
  }
};

//Google Sign-In
export const google = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (user) {
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
      const { password: pass, ...rest } = user._doc;
      res
        .cookie("access_token", token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
          path: '/',
          maxAge: 7 * 24 * 60 * 60 * 1000
        })
        .status(200)
        .json(rest);
    } else {
      const generatedPassword =
        Math.random().toString(36).slice(-8) +
        Math.random().toString(36).slice(-8);
      const hashedPassword = bcryptjs.hashSync(generatedPassword, 10);
      const newUser = new User({
        username:
          req.body.name.split(" ").join("").toLowerCase() +
          Math.random().toString(36).slice(-4),
        email: req.body.email,
        password: hashedPassword,
        avatar: req.body.photo,
      });
      await newUser.save();
      const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET);
      const { password: pass, ...rest } = newUser._doc;
      res
        .cookie("access_token", token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
          path: '/',
          maxAge: 7 * 24 * 60 * 60 * 1000
        })
        .status(200)
        .json(rest);
    }
  } catch (error) {
    next(error);
  }
};
//Sign-Out
export const signOut = async (req, res, next) => {
  try {
    res.clearCookie("access_token", { 
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
    });
    res.status(200).json("User has been logged out!");
  } catch (error) {
    next(error);
  }
};
