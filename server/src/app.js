import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import vendorRoutes from "./routes/vendor.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import customerRoutes from "./routes/customer.routes.js";
import bookingRoutes from "./routes/booking.routes.js";
import { setupGraphQL } from "./config/graphql.js";
import { logger, requestLogger } from "./utils/logger.js";

dotenv.config();

const app = express();

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  }),
);

// Request logging
app.use(requestLogger);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});
app.use("/api/", limiter);

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// API routes
app.use("/api/vendor", vendorRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/bookings", bookingRoutes);

// Health check endpoint
app.get("/health", (req, res) => {
  logger.info("Health check accessed");
  res.status(200).json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  });
});

// // GraphQL Playground endpoint (development only)
// if (process.env.NODE_ENV !== "production") {
//   app.get("/graphql-playground", (req, res) => {
//     res.send(`
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <title>GraphQL Playground</title>
//           <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/graphql-playground-react/build/static/css/index.css" />
//         </head>
//         <body>
//           <div id="root">
//             <style>
//               body {
//                 margin: 0;
//                 font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
//                   'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
//                   sans-serif;
//                 -webkit-font-smoothing: antialiased;
//                 -moz-osx-font-smoothing: grayscale;
//               }
//             </style>
//             <script type="text/javascript" src="https://cdn.jsdelivr.net/npm/graphql-playground-react/build/static/js/middleware.js"></script>
//           </div>
//           <script type="text/javascript">
//             window.addEventListener('load', function(event) {
//               GraphQLPlayground.init(document.getElementById('root'), {
//                 endpoint: '/graphql',
//                 subscriptionEndpoint: 'ws://localhost:5000/graphql',
//                 headers: {
//                   'Authorization': 'Bearer YOUR_TOKEN_HERE'
//                 }
//               });
//             });
//           </script>
//         </body>
//       </html>
//     `);
//   });
// }

// // GraphQL setup
// setupGraphQL(app);

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// Database connection
mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/lab-management")
  .then(() => {
    console.log("Connected to MongoDB");

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error);
    process.exit(1);
  });

export default app;
