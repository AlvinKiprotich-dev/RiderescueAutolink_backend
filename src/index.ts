import { dbConnection } from "./config/db.config";
import { bootstrap } from "./utils/api.bootstrap";
import { PORT } from "./config/env.config";
import cookieParser from "cookie-parser";
import express from "express";
import morgan from "morgan";
import cors from "cors";
import path from "path";

/// - Initialize the app and port
const port = PORT;
const app = express();

/// - Core middleware
app.use(cookieParser());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

/// - Serve static files
app.use(express.static(path.join(__dirname, "../public")));

/// - Start server function
async function startServer() {
  try {
    /// - Route and DB setup
    bootstrap(app, __dirname);
    dbConnection();

    /// - Start the combined server
    app.listen(port, () => console.log(`Server (HTTP) listening on http://localhost:${port}`));
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

// Start the server
startServer();
