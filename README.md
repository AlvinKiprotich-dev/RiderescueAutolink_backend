# RideRescue API

A robust backend API service for connecting drivers with service providers, built with Node.js, Express, and TypeScript.

## Features

- User authentication and authorization
- Driver and service provider user management
- Service request handling
- File upload capabilities
- Logging and error handling
- Input validation using Zod
- MongoDB database integration

## Tech Stack

- **Runtime Environment:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (JSON Web Tokens)
- **File Upload:** Multer
- **Validation:** Zod
- **Logging:** Winston
- **Testing:** Jest

## Prerequisites

- Node.js (v14 or higher)
- MongoDB
- npm or yarn package manager

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd riderescue-api
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory and add the following environment variables:
```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

## Available Scripts

- `npm start`: Start the production server
- `npm run dev`: Start the development server with hot-reload
- `npm run build`: Build the TypeScript code
- `npm test`: Run tests
- `npm run clean`: Clean the build directory

## Project Structure

```
src/
├── config/         # Configuration files
├── middleware/     # Custom middleware
├── routes/         # API routes
├── types/          # TypeScript type definitions
└── index.ts        # Application entry point
```

## API Documentation

The API provides endpoints for:

- User authentication (login, register, logout)
- User profile management
- Service request creation and management
- File uploads

## Development

1. Start the development server:
```bash
npm run dev
```

2. The server will start on `http://localhost:3000` (or the port specified in your .env file)

## Testing

Run the test suite:
```bash
npm test
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details. 