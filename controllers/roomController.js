import { Room } from "../models/Room.js";
import { Booking } from "../models/Booking.js";
import { readCache, writeCache, clearCache } from "../cache.js";
import { logger } from "../logger.js";

// Hur länge en kopia av rumslistan får ligga i cachen
const CACHE_SECONDS = 120;

export const createRoom = async (req, res) => {
    try {
        const { name, capacity, type } = req.body ?? {};

        if (!name || !capacity || !type ) {
            return res.status(400).json({
                message: "Namn, kapacitet och rumstyp krävs."
            });
        }

        const newRoom = await Room.create({
            name,
            capacity,
            type
        });

        await clearCache("rooms:");

        return res.status(201).json({
            message: "Rummet har skapats!",
            room: newRoom
        });        
    } catch (err) {
        if (err.name === "ValidationError") {
            return res.status(400).json({
                message: err.message
            });
        }

        logger.error(`Fel vid skapning av rum: ${err.message}`);

        return res.status(500).json({
            message: "Ett serverfel inträffade!"
        });
    }
}

export const getRooms = async (req, res) => {
    try {
        const cacheKey = "rooms:all";

        const cached = await readCache(cacheKey);

        if (cached) {
            logger.info(`Hämtar rum från cache (${cacheKey})`);
            return res.status(200).json(cached);
        }

        const rooms = await Room.find();

        await writeCache(cacheKey, CACHE_SECONDS, rooms);

        logger.info(`Hämtar rum från databas (${cacheKey})`);

        return res.status(200).json(rooms);

    } catch(err) {
        logger.error(`Fel vid hämtning av rum: ${err.message}`);
        return res.status(500).json({
            message: "Ett serverfel inträffade!"
        });
    }
};

export const getRoomById = async (req, res) => {
    try {
        const { id } = req.params;

        const room = await Room.findById(id);

        if (!room) {
            return res.status(404).json({
                message: "Rummet hittades inte."
            });
        }

        return res.status(200).json(room);

    } catch (err) {
        if (err.name === "CastError") {
            return res.status(400).json({
                message: "Ogiltigt rums-ID."
            });
        }

        logger.error(`Fel vid hämtning av rum: ${err.message}`);

        return res.status(500).json({
            message: "Ett serverfel inträffade."
        });
    }
};

export const updateRoom = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, capacity, type } = req.body ?? {};

        if (!name || !capacity || !type) {
            return res.status(400).json({
                message: "Namn, kapacitet och rumstyp krävs."
            });
        }


        const updatedRoom = await Room.findByIdAndUpdate(
            id,
            { name, capacity, type },
            { returnDocument: "after", runValidators: true} 
        );

        if(!updatedRoom) {
            return res.status(404).json({
                message: "Rummet hittades inte."
            });
        }

        await clearCache("rooms:");

        return res.status(200).json ({
            message: "Rummet har uppdaterats!",
            room: updatedRoom
        });

    } catch (err) {
        if (err.name === "CastError") {
            return res.status(400).json({
                message: "Ogiltigt ID eller värde"
            });
        }

        if (err.name === "ValidationError") {
            return res.status(400).json({
                message: err.message
            });
        }

        logger.error(`Fel vid uppdatering av rum: ${err.message}`);

        return res.status(500).json({
            message: "Ett serverfel inträffade."
        });
    }
};


// Ta bort rum - Endast Admin har behörighet
export const deleteRoom = async (req, res) => {
    try {
        const { id } = req.params;

        const room = await Room.findById(id);

        if(!room) {
            return res.status(404).json({
                message: "Rummet hittades inte."
            });
        }

        const hasBookings = await Booking.exists({ roomId: id });

        if(hasBookings) {
            return res.status(409).json({
                message: "Rummet har bokningar och kan således inte raderas."
            });
        }

        await room.deleteOne()

        await clearCache("rooms:");

        return res.status(200).json({
            message: "Rummet har raderats!"
        });

    } catch (err) {
        if (err.name === "CastError") {
            return res.status(400).json({
                message: "Ogiltigt rums-ID."
            });
        }

        logger.error(`Fel vid borttagning av rum: ${err.message}`);

        return res.status(500).json({
            message: "Ett serverfel har inträffat!"
        });
    }
}