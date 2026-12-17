import path from "node:path";
import winston from "winston";

const { combine, timestamp, json, simple } = winston.format;

// konfigurera loggning till terminalen
export const logger = winston.createLogger({
    level: "info",
    transports: [
        new winston.transports.Console({
            format: simple()
        }),
    ],
});

// Spara loggar till filer vid lokal utveckling
if (process.env.NODE_ENV !== "production") {
    const logsDir = path.join(import.meta.dirname, "logs");
    const fileFormat = combine(timestamp(), json());

    logger.add(new winston.transports.File({
        filename: path.join(logsDir, "error.log"),
        level: "error",
        format: fileFormat,
    }));

    logger.add(new winston.transports.File({
        filename: path.join(logsDir, "combined.log"),
        format: fileFormat,
    }));
}