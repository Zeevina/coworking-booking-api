import mongoose from "mongoose";
import { logger } from "../logger.js";

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        logger.info("Connected to MongoDB!");
    } catch (err) {
        logger.error("Ett fel har inträffat vid anslutning till databasen:", err.message);
        process.exit(1);
    }
};

export default connectDB;