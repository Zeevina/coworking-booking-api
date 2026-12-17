import { Server } from "socket.io";
import { logger } from "./logger.js";
import jwt from "jsonwebtoken";

export const io = new Server();

// Autentisering av socket.IO-anslutningar
io.use((socket, next) => {
    const token = socket.handshake.auth?.token
    ?? socket.handshake.headers.authorization?.split(" ")[1];

    if (!token) {
        return next(new Error("Token saknas."));
    }

    try {
        const user = jwt.verify(token, process.env.JWT_SECRET);

        socket.data.userId = user.userId;
        socket.data.role = user.role;

        next();

    } catch {
        next(new Error("Ogiltig eller utgången token."));
    }
});

// Hantera klientanslutningar
io.on("connection", (socket) => {
    logger.info(`Ansluten ${socket.id} (${socket.data.userId})`);

    socket.on("disconnect", () => {
        logger.info(`Frånkopplad: ${socket.id}`);
    });
});