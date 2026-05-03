import winston from "winston";
import path from "path";

// Define log levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Define colors for each level
const colors = {
  error: "red",
  warn: "yellow",
  info: "green",
  http: "magenta",
  debug: "white",
};

// Tell winston that you want to link the colors
winston.addColors(colors);

// Define which level to log based on environment
const level = () => {
  const env = process.env.NODE_ENV || "development";
  const isDevelopment = env === "development";
  return isDevelopment ? "debug" : "warn";
};

// Define different log formats
const format = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss:ms" }),
  winston.format.colorize({ all: true }),
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`,
  ),
);

// Define which transports the logger must use
const transports = [
  // Console transport
  new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple(),
    ),
  }),

  // File transport for errors
  new winston.transports.File({
    filename: path.join("logs", "error.log"),
    level: "error",
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json(),
    ),
  }),

  // File transport for all logs
  new winston.transports.File({
    filename: path.join("logs", "combined.log"),
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json(),
    ),
  }),
];

// Create the logger
const logger = winston.createLogger({
  level: level(),
  levels,
  format,
  transports,
  exitOnError: false,
});

// Create a stream object with a 'write' function that will be used by `morgan`
logger.stream = {
  write: (message) => logger.http(message.trim()),
};

// Helper functions for structured logging
const logInfo = (message, meta = {}) => {
  logger.info(message, meta);
};

const logError = (message, error = null, meta = {}) => {
  const errorMeta = error
    ? {
        error: error.message,
        stack: error.stack,
        ...meta,
      }
    : meta;
  logger.error(message, errorMeta);
};

const logWarn = (message, meta = {}) => {
  logger.warn(message, meta);
};

const logDebug = (message, meta = {}) => {
  logger.debug(message, meta);
};

const logHttp = (message, meta = {}) => {
  logger.http(message, meta);
};

// Request logging middleware
const requestLogger = (req, res, next) => {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;
    const logData = {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip || req.connection.remoteAddress,
      userAgent: req.get("User-Agent"),
    };

    if (res.statusCode >= 400) {
      logError(
        `HTTP ${res.statusCode} - ${req.method} ${req.originalUrl}`,
        null,
        logData,
      );
    } else {
      logHttp(
        `HTTP ${res.statusCode} - ${req.method} ${req.originalUrl}`,
        logData,
      );
    }
  });

  next();
};

// Database operation logging
const logDbOperation = (operation, collection, data = {}) => {
  logInfo(`DB Operation: ${operation} on ${collection}`, data);
};

// Authentication logging
const logAuth = (action, userId, success = true, meta = {}) => {
  const message = `Auth: ${action} - User: ${userId} - Success: ${success}`;
  if (success) {
    logInfo(message, meta);
  } else {
    logWarn(message, meta);
  }
};

// Business logic logging
const logBusiness = (action, vendorId, data = {}) => {
  logInfo(`Business: ${action} - Vendor: ${vendorId}`, data);
};

export {
  logger,
  logInfo,
  logError,
  logWarn,
  logDebug,
  logHttp,
  logDbOperation,
  logAuth,
  logBusiness,
  requestLogger,
};
