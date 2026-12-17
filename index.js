import "dotenv/config";
import "./cache.js";
import { logger } from "./logger.js";
import { notFound, errorHandler } from "./middleware/errors.js";

import http from "http";
import { io } from "./realtime.js";

import express from "express";
import connectDB from "./config/db.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import userRoutes from "./routes/userRoutes.js";

const app = express();
const server = http.createServer(app);

io.attach(server);

const PORT = process.env.PORT || 3000;


app.use(express.json());

app.use("/", authRoutes);
app.use("/rooms", roomRoutes);
app.use("/bookings", bookingRoutes);
app.use("/users", userRoutes);

app.get("/", (req, res) => {
    res.json({
        message: "Välkommen till Coworking Mötesbokning!"
    });
});

// Hantera förfrågningar till endpoints som inte existerar
app.use(notFound);

// Central felhantering
app.use(errorHandler);

const startServer = async () => {
    await connectDB();

    server.listen(PORT, () => {
        logger.info(`Servern körs på http://localhost:${PORT}`);
    });
};

 
startServer();