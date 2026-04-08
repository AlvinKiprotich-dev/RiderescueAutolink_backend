import jwt, { JwtPayload } from "jsonwebtoken";
import { catchAsyncError } from "../utils/api.catcher";
import { UserRequest } from "../types/global";
import { ApiError } from "../utils/api.errors";
import { JWT_SECRET } from "../config/env.config";
import { NextFunction, Response } from "express";
import User from "../routes/users/model";

/**
 * Middleware function that protects routes by ensuring the user is authenticated.
 * This function verifies the JWT token from cookies or the Authorization header,
 * decodes it, checks the user's existence, and attaches the user object to the request.
 * If the token is invalid or missing, an error is thrown.
 *
 * @param {UserRequest} req - The request object containing the user and JWT token.
 * @param {Response} res - The response object used to send responses back to the client.
 * @param {NextFunction} next - The next middleware function to call if the user is authenticated.
 *
 * @throws {ApiError} - If the token is missing, invalid, or expired.
 * @throws {ApiError} - If the user does not exist.
 *
 * @description This middleware does the following:
 * - Retrieves the JWT token from cookies or the Authorization header.
 * - Verifies and decodes the JWT token.
 * - Retrieves the associated user from the database.
 * - Attaches the user data to the request object for further processing.
 */
const protectedRoute = catchAsyncError(
  async (req: UserRequest, _res: Response, next: NextFunction) => {
    // Retrieve the JWT token from cookies or Authorization header
    const token =
      req?.cookies?.token || req?.headers?.authorization?.split(" ")[1];

    // If no token is found, return an error response
    if (!token) return next(new ApiError(401, "Token was not provided!"));

    let decoded: JwtPayload;

    try {
      // Verify and decode the JWT token
      decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;

      // Retrieve the user based on the decoded token's user ID
      const user = await User.findById(decoded.userId);

      // If the user does not exist, return an error response
      if (!user) return next(new ApiError(404, "Unauthorized"));

      // Attach the user data to the request object
      req.user = user as any;
    } catch (error) {
      return next(new ApiError(401, "Invalid token."));
    }

    next();
  }
);

export { protectedRoute };
