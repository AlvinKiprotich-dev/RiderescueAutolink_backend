import { Response } from "express";
import jwt from "jsonwebtoken";
import { Types } from "mongoose";
import * as env from "../config/env.config";

const generateTokenAndSetCookies = (
  userId: Types.ObjectId,
  res: Response<any, Record<string, any>>
) => {

  const token = jwt.sign({ userId }, process.env.JWT_SECRET || "", {
    expiresIn: "15d",
  });

  res.cookie("token", token, {
    maxAge: 15 * 24 * 60 * 60 * 1000, // 15 days
    httpOnly: true,
    sameSite: env.COOKIE_SAME_SITE as any,
    secure: env.COOKIE_SECURE,
    domain: env.COOKIE_DOMAIN, // This will be undefined for public suffix domains
  });

  return token;
};

export default generateTokenAndSetCookies;
