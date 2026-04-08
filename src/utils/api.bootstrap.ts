import express, { Request, Response, NextFunction } from "express";
import { globalErrorHandler } from "../middleware/error";
import fs from "fs";
import path from "path";
import { ApiResponse } from "./api.response";
import { APP_AUTHOR, APP_DESCRIPTION, APP_NAME, APP_VERSION } from "../config/env.config";
import { ApiError } from "./api.errors";

/**
 * Gets the appropriate route file path based on environment
 * @param routesPath Base routes directory path
 * @param folder Folder name containing the route
 * @returns Full path to the route file
 */
function getRouteFilePath(routesPath: string, folder: string): string {
  // Check for TypeScript file first (development)
  const tsFile = path.join(routesPath, folder, "routes.ts");
  if (fs.existsSync(tsFile)) {
    return tsFile;
  }

  // Check for JavaScript file (production)
  const jsFile = path.join(routesPath, folder, "routes.js");
  if (fs.existsSync(jsFile)) {
    return jsFile;
  }

  return ""; // Return empty string if no file found
}

/**
 * Dynamically imports a route module
 * @param filePath Path to the route file
 * @returns Imported route module
 */
function importRouteModule(filePath: string) {
  try {
    // Use require for CommonJS compatibility with ts-node
    const relativePath = path.relative(__dirname, filePath);
    const module = require(relativePath);
    return module;
  } catch (error) {
    try {
      // Try with .js extension (ts-node compiled output)
      const jsPath = filePath.replace(/\.ts$/, ".js");
      const relativeJsPath = path.relative(__dirname, jsPath);
      const module = require(relativeJsPath);
      return module;
    } catch (err) {
      try {
        // Try absolute path as fallback
        const module = require(filePath);
        return module;
      } catch (finalErr) {
        console.error(`Failed to import route module: ${filePath}`, finalErr);
        console.error(`Relative path attempted: ${path.relative(__dirname, filePath)}`);
        console.error(
          `JS path attempted: ${path.relative(__dirname, filePath.replace(/\.ts$/, ".js"))}`
        );
        console.error(`Absolute path attempted: ${filePath}`);
        return null;
      }
    }
  }
}

/**
 * Recursively scans a directory for route files
 * @param basePath Base routes directory path
 * @param currentPath Current directory being scanned
 * @returns Array of objects containing route file path and its relative path
 */
function scanForRouteFiles(
  basePath: string,
  currentPath: string = ""
): Array<{ filePath: string; routePath: string }> {
  const fullPath = path.join(basePath, currentPath);
  const items = fs.readdirSync(fullPath);
  const routeFiles: Array<{ filePath: string; routePath: string }> = [];

  for (const item of items) {
    const itemPath = path.join(fullPath, item);
    const stat = fs.statSync(itemPath);

    if (stat.isDirectory()) {
      // Recursively scan all subdirectories
      const subPath = path.join(currentPath, item);
      routeFiles.push(...scanForRouteFiles(basePath, subPath));
    } else if (item === "routes.ts" || item === "routes.js") {
      // Found a route file - the route path should be the directory path
      const routePath = currentPath.replace(/\\/g, "/"); // Normalize path separators
      routeFiles.push({
        filePath: itemPath,
        routePath: routePath, // This will be the full path (e.g., "auth", "services/hours", etc.)
      });
    }
  }

  return routeFiles;
}

/**
 * Bootstraps the Express application by setting up routes and middleware.
 *
 * @param {express.Application} app - The Express application instance.
 * @param {string} directory - The base directory containing route folders.
 *
 * This function performs the following tasks:
 * 1. Dynamically loads all route modules from `directory/src/routes/<folder-name>/route`.
 * 2. Registers each route path to the Express application using `app.use` with `folder-name` as the route prefix.
 * 3. Handles all undefined routes by responding with a 404 error and the message "Endpoint was not found".
 * 4. Uses the global error handler middleware to manage errors.
 */
export function bootstrap(app: express.Application, directory: string) {
  // Path to the directory containing all route folders
  const routesPath = path.join(directory, "routes");
  console.log(`Routes directory: ${routesPath}`);

  // Check if the routes directory exists
  if (!fs.existsSync(routesPath)) {
    throw new Error(`Routes directory not found: ${routesPath}`);
  }

  // Track registered routes
  const registeredRoutes: string[] = [];

  // Scan for all route files recursively
  const routeFiles = scanForRouteFiles(routesPath);

  // Register each route
  // Sort routes by path depth to ensure parent routes are registered first
  const sortedRouteFiles = routeFiles.sort((a, b) => {
    const aDepth = (a.routePath.match(/\//g) || []).length;
    const bDepth = (b.routePath.match(/\//g) || []).length;
    return aDepth - bDepth;
  });

  for (const { filePath, routePath } of sortedRouteFiles) {
    try {
      const module = importRouteModule(filePath);

      if (module?.default) {
        // Register the route to the Express application
        // For nested routes, use the full path (e.g., "/services/hours")
        // For top-level routes, use just the name (e.g., "/auth")
        const normalizedPath = routePath.startsWith("/") ? routePath : `/${routePath}`;

        app.use(normalizedPath, module.default);
        registeredRoutes.push(normalizedPath);
        console.log(`Route registered: ${normalizedPath}`);
      } else {
        console.warn(`No default export found in: ${filePath}`);
      }
    } catch (err) {
      console.error(`Failed to load route from: ${filePath}`, err);
      // Continue with other routes instead of crashing
    }
  }

  // Define the root route handler AFTER all routes are loaded
  app.route("/").get((_req: Request, res: Response) => {
    new ApiResponse(200, "API is running", {
      name: APP_NAME,
      version: APP_VERSION,
      description: APP_DESCRIPTION,
      author: APP_AUTHOR,
      timestamp: new Date().toISOString(),
      endpoints: registeredRoutes,
      totalEndpoints: registeredRoutes.length,
    }).send(res);
  });

  // Handle undefined routes by returning a 404 error
  app.all("*", (req: Request, _res: Response, next: NextFunction) => {
    next(
      new ApiError(404, "Endpoint was not found", [
        {
          field: req.originalUrl,
          message: "The requested endpoint was not found on this server.",
        },
      ])
    );
  });

  // Use the global error handler middleware to manage errors
  app.use(globalErrorHandler);
}
