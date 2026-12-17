import mongoose from "mongoose";
import { logger } from "../logger.js";

// Hantera förfrågningar till endpoints som inte existerar
export function notFound(req, res) {
    return res.status(404).json({
        message: `Finns inte: ${req.method} ${req.originalUrl}`
    });
}

// Central felhantering
export function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);

    // Ogiltig JSON
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Bodyn är inte giltig JSON."
        });
    }

    // Fel från Mongoose
    if ( 
        err instanceof mongoose.Error.ValidationError ||
        err instanceof mongoose.Error.CastError
    ) {
        return res.status(400).json({
            message: "Ogiltigt ID eller värde."
        });
    }

    // Hantera övriga klientfel
    if (err.status >= 400 && err.status < 500) {
        return res.status(err.status).json({
            message: err.message
        });
    }

    // Logga oväntade serverfel
    logger.error(err.message, {
        stack: err.stack,
        url: req.path
    });

    return res.status(500).json({
        message: "Ett serverfel har inträffat!"
    });
}