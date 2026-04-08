import jwt from "jsonwebtoken";
import { ApiError } from "./api.errors";
import { JWT_SECRET } from "../config/env.config";

export const verifyToken = async (token: string): Promise<any> => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    throw new ApiError(401, "Invalid token");
  }
}; 