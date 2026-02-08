// controllers/authController.js
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import catchAsync from "../utils/catchAsync.js";
import dotenv from "dotenv";
dotenv.config();

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });

export const register = catchAsync(async (req, res, next) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return next(new ApiError("Name, email and password are required", 400));
  const existing = await User.findOne({ email });
  if (existing) return next(new ApiError("User already exists", 400));
  const user = await User.create({ name, email, password });
  const token = signToken(user._id);
  res
    .status(201)
    .json({ status: "success", token, data: { user: user.toJSON() } });
});

export const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password)
    return next(new ApiError("Please provide email and password", 400));
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password)))
    return next(new ApiError("Incorrect email or password", 401));
  const token = signToken(user._id);
  // Optionally: create and return refresh token (store it in DB/Redis)
  res
    .status(200)
    .json({ status: "success", token, data: { user: user.toJSON() } });
});

/**
 * Logout options:
 * - Stateless: client simply deletes the token on their side. Response below is harmless server-side acknowledgement.
 * - Stateful: implement refresh tokens saved server-side (DB or Redis) and delete/invalidate the refresh token here.
 */
export const logout = catchAsync(async (req, res) => {
  // If you use refresh tokens, remove it from storage here.
  res.status(200).json({ status: "success", message: "Logout successful" });
});

export const getMe = catchAsync(async (req, res) => {
  res.status(200).json({ status: "success", data: { user: req.user } });
});
