import { DateTime } from "luxon";  //A library that handles dates, time and timezones

import { io } from "../realtime.js";
import { logger } from "../logger.js";

import { Booking } from "../models/Booking.js";
import { Room } from "../models/Room.js";
import { User } from "../models/User.js";
import { permissions } from "../roles.js";


// Skapar ny bokning
export const createBooking = async (req, res) => {
    try {
        const { roomId, startTime, endTime } = req.body ?? {};
        const userId = req.user.userId;

        if (!roomId || !startTime || !endTime ) {
            return res.status(400).json({
                message: "Rums-ID, starttid eller sluttid krävs!"
            });
        }

        if(
            typeof startTime !== "string" ||
            typeof endTime !== "string"
        ) {
            return res.status(400).json({
                message: "Starttid och sluttid måste anges som text."
            });
        }

        const start = DateTime.fromFormat(
            startTime,
            "yyyy-MM-dd HH:mm",
            { zone: "Europe/Stockholm" }
        ).toJSDate();
        const end = DateTime.fromFormat(
            endTime,
            "yyyy-MM-dd HH:mm",
            { zone: "Europe/Stockholm" }
        ).toJSDate();

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return res.status(400).json({
                message: "Ogiltigt datumformat. Använd YYYY-MM-DD HH:MM"
            });
        }

        if (start >= end) {
            return res.status(400).json({
                message: "Sluttiden måste vara efter starttiden."
            });
        }

        const room = await Room.findById(roomId);

        if (!room) {
            return res.status(404).json({
                message: "Rummet hittades inte."
            });                
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(401).json({
                message: "Användaren existerar inte."
            });
        }

        const existingBooking = await Booking.findOne({
            roomId,
            startTime: { $lt: end },
            endTime: {$gt: start }
        });

        if (existingBooking) {
            return res.status(409).json({
                message: "Rummet är redan bokat under vald tid."
            });
        }

        const newBooking = await Booking.create({
            roomId,
            userId,
            startTime: start,
            endTime: end
        });

        io.emit("bookingCreated", {
            message: "En ny bokning har skapats!"
        });

        return res.status(201).json({
            message: "Bokningen har skapats!",
            booking: newBooking
        });

    } catch (err) {
        if (
            err.name === "CastError" ||
            err.name === "ValidationError"
        ) {
            return res.status(400).json({
                message: "Ogiltigt ID eller värde."
            });
        }

        logger.error(`Fel vid skapande av bokning: ${err.message}`);

        return res.status(500).json({
            message: "Ett serverfel inträffade!"
        });
    }
};

// Hämta alla bokningar
export const getBookings = async (req, res) => {
    try {
        const allowed = permissions[req.user.role];

        let bookings;

        if (allowed.includes("readAllBookings")) {
            bookings = await Booking.find()
                .populate("roomId", "name capacity type")
                .populate("userId", "username");
        } else {
            bookings = await Booking.find({ userId: req.user.userId })
            .populate("roomId", "name capacity type")
            .populate("userId", "username");
        }

        res.status(200).json(bookings);
    } catch(err) {
        logger.error(`Fel vid hämtning av bokningar: ${err.message}`);

        res.status(500).json({
            message: "Kunde inte hämta bokningar."
        });
    }
};

// Söka upp och visa specifik bokning genom att ange bokningens ID
export const getBookingById = async (req, res) => {
    try {
        const allowed = permissions[req.user.role];
        const { id } = req.params;

        const booking = await Booking.findById(id);

        if (!booking) {
            return res.status(404).json({
                message: "Bokningen hittades inte!"
            });
        }

        if (!allowed.includes("readAllBookings") && booking.userId.toString() !== req.user.userId) {
            return res.status(403).json({
                message: "Åtkomst nekad."
            });
        }

        await booking.populate("roomId", "name capacity type");
        await booking.populate("userId", "username");

        return res.status(200).json(booking);
    } catch (err) {
        if (err.name === "CastError") {
            return res.status(400).json({
                message: "Ogiltigt boknings-ID!"
            });
        }

        logger.error(`Fel vid hämtning av bokning: ${err.message}`);

        return res.status(500).json({
            message: "Ett server fel inträffade!"
        });
    }
};

// Uppdatera en bokning
export const updateBooking = async (req, res) => {
    try {
        const allowed = permissions[req.user.role];
        const { id } = req.params;
        const { roomId, startTime, endTime } = req.body ?? {};
        
        const booking = await Booking.findById(id);

        if (!booking) {
            return res.status(404).json({
                message: "Bokningen hittades inte."
            });
        }

        // Om ändring försöker ske av någon som inte har rollen Admin ska denne nekas
        // Endast Adminroller kan ändra bokningar som tillhör andra användare
        if (!allowed.includes("updateAllBookings") && booking.userId.toString() !== req.user.userId) {
            return res.status(403).json({
                message: "Åtkomst nekad."
            });
        }

        if (!roomId || !startTime || !endTime ) {
            return res.status(400).json({
                message: "Rums-ID, starttid eller sluttid krävs."
            });
        }

        if (
            typeof startTime !== "string" ||
            typeof endTime !== "string"
        ) {
            return res.status(400).json({
                message: "Starttid och sluttid måste anges som text"
            });
        }

        const start = DateTime.fromFormat(
            startTime,
            "yyyy-MM-dd HH:mm",
            { zone: "Europe/Stockholm" }
        ).toJSDate();

        const end = DateTime.fromFormat(
            endTime,
            "yyyy-MM-dd HH:mm",
            { zone: "Europe/Stockholm" }
        ).toJSDate();

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return res.status(400).json({
                message: "Ogiltigt datumformat. Använd YYYY-MM-DD HH:MM."
            });
        }

        if (start >= end) {
            return res.status(400).json({
                message: "Sluttiden måste vara efter starttiden!"
            });
        }

        const room = await Room.findById(roomId);

        if(!room) {
            return res.status(404).json({
                message: "Rummet hittades inte."
            });
        }

        // Letar efter existerande bokningar under angiven tid som användaren vill byta till
        const existingBooking = await Booking.findOne({ 
            _id: { $ne: id },           // Söker igenom andra bokningar som inte har samma ID som den hämtade bokningen
            roomId,
            startTime: { $lt: end },    // Kontrollerar om starttiden är mindre än sluttiden
            endTime: { $gt: start }     // Kontrollerar om sluttiden är högre än starttiden
        });

        // Om det finns en tidsbokning under angiven tid returneras ett fel.
        if (existingBooking) {
            return res.status(409).json({
                message: "Det finns redan en tidsbokning under den valda tiden."
            });
        }

        booking.roomId = roomId;
        booking.startTime = start;
        booking.endTime = end;

        await booking.save(); // Sparar ändringar i ett Mongoose-dokument

        io.emit("bookingUpdated", {
            message: "En bokning har uppdaterats!"
        });

        await booking.populate("roomId", "name capacity type");
        await booking.populate("userId", "username");

        return res.status(200).json({
            message: "Bokningen har uppdaterats!",
            booking: booking
        });

    } catch(err) {
        if (
            err.name === "CastError" ||
            err.name === "ValidationError"
        ) {
            return res.status(400).json({
                message: "Ogiltigt ID eller värde"
            });
        }

        logger.error(`Fel vid uppdatering av bokning: ${err.message}`);

        return res.status(500).json({
            message: "Ett serverfel inträffade."
        });
    }
};


// Tar bort en bokning
export const deleteBooking = async (req, res) => {
    try {
        const allowed = permissions[req.user.role];
        const { id } = req.params;

        const booking = await Booking.findById(id);

        if(!booking) {
            return res.status(404).json({
                message: "Bokningen hittades inte."
            });
        }

        if (!allowed.includes("deleteAllBookings") && booking.userId.toString() !== req.user.userId) {
            return res.status(403).json({
                message: "Åtkomst nekad."
            });
        }

        await booking.deleteOne();

        io.emit("bookingDeleted", {
            message: "En bokning har raderats!"
        });

        return res.status(200).json({
            message: "Bokningen har raderats!"
        });

    } catch (err) {
        if (err.name === "CastError") {
            return res.status(400).json({
                message: "Ogiltigt boknings-ID"
            });
        }

        logger.error(`Fel vid radering av bokning: ${err.message}`);

        return res.status(500).json({
            message: "Ett serverfel inträffade."
        });
    }
};