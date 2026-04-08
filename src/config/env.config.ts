// Purpose: To store all the environment variables and configurations in one place.
import dotenv from "dotenv";

dotenv.config();

// Application configurations
export const APP_NAME = process.env.APP_NAME || "Express API";
export const APP_VERSION = process.env.APP_VERSION || "1.0.0";
export const APP_DESCRIPTION = process.env.APP_DESCRIPTION || "REST API";
export const APP_AUTHOR = process.env.APP_AUTHOR || "Author";

// Server and database configurations
export const PORT = process.env.PORT || 5000;
export const JWT_SECRET = process.env.JWT_SECRET || "secret";
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";
export const NODE_ENV = process.env.NODE_ENV || "production";
export const MONGODB_URI = process.env.MONGODB_URI || "";
export const SECRET_KEY = process.env.SECRET_KEY || "";
export const HASH_SALT = parseInt(process.env.HASH_SALT || "10", 10);

// Frontend URL for password reset links
export const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";
export const RESET_PASSWORD_PATH = process.env.RESET_PASSWORD_PATH || "reset-password";

// Cookie configurations
export const COOKIE_DOMAIN = process.env.COOKIE_DOMAIN || undefined;
export const COOKIE_SECURE = process.env.NODE_ENV === "production";
export const COOKIE_SAME_SITE = process.env.COOKIE_SAME_SITE || "lax";

// Email configurations
export const EMAIL_HOST = process.env.EMAIL_HOST || "smtp.gmail.com";
export const EMAIL_PORT = parseInt(process.env.EMAIL_PORT || "587");
export const EMAIL_USER = process.env.EMAIL_USER || "";
export const EMAIL_PASS = process.env.EMAIL_PASS || "";
export const EMAIL_FROM = process.env.EMAIL_FROM || "";
export const EMAIL_NAME = process.env.EMAIL_NAME || "RideRescue AutoLink";
export const EMAIL_SERVICE = process.env.EMAIL_SERVICE || "gmail";

// Google OAuth2 configurations
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
export const GOOGLE_SERVER_CLIENT_ID = process.env.GOOGLE_SERVER_CLIENT_ID;
export const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || "";

// Cloudinary configurations
export const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || "";
export const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY || "";
export const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET || "";

// OneSignal configurations
export const ONESIGNAL_APP_ID = process.env.ONESIGNAL_APP_ID || "265c7eec-d1f5-4bd2-8a15-629eb0970f7d";
export const ONESIGNAL_REST_API_KEY = process.env.ONESIGNAL_REST_API_KEY || "YOUR_REST_API_KEY_HERE";