import { StatusCodes } from "http-status-codes";
import { BadRequestError, UnauthenticatedError } from "../errors/index.js";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      throw new BadRequestError("Please provide name, email, and password");
    }

    const user = await User.create({ name, email, password });

    const token = jwt.sign(
      { userId: user._id, name: user.name }, // or user.getName()
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_LIFETIME || "30d" }
    );

    res.status(StatusCodes.CREATED).json({
      user: { name: user.name, email: user.email },
      token,
    });
  } catch (err) {
    // handle duplicate email nicely
    if (err.code === 11000) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ msg: "Email already exists" });
    }
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new BadRequestError("Please provide email and password");
    }
    const user = await User.findOne({ email });
    if (!user) {
      throw new UnauthenticatedError("Invalid Credentials");
    }
    // add password validation here, e.g. user.comparePassword(password)
    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) {
      throw new UnauthenticatedError("Invalid Credentials");
    }

    const token = user.createJWT();
    res
      .status(StatusCodes.OK)
      .json({ user: { name: user.name, email: user.email }, token });
  } catch (err) {
    next(err);
  }
};

export { register, login };
