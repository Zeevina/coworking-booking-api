import mongoose from "mongoose";
import { User } from "../models/User.js";
import { Booking } from "../models/Booking.js";
import { ROLES } from "../roles.js";
import { logger } from "../logger.js";

// Hämta alla användare -visa inte lösenord
export const getUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password");

        return res.status(200).json(users);

    } catch (err) {
        logger.error(`Fel vid hämtning av användare: ${err.message}`);

        return res.status(500).json({
            message: "Ett serverfel inträffade."
        });
    }
};


// Hämta användare genom id - visa inte lösenord
export const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findById(id).select("-password");

        if(!user) {
            return res.status(404).json({
                message: "Användaren hittades inte!"
            });
        }

        return res.status(200).json(user);

    } catch (err) {
        if (err.name === "CastError") {
            return res.status(400).json({
                message: "Ogiltigt användar-ID"
            });
        }

        logger.error(`Fel vid hämtning av användare: ${err.message}`);

        return res.status(500).json({
            message: "Ett serverfel inträffade!"
        });
    }
};


// Uppdatera en användare
export const updateUser = async (req, res) => {
    try {
        const { username, role } = req.body ?? {};
        const newData = { username, role };
        const userId = req.params.id;

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json ({
                message: "Ogiltigt användar-ID"
            });            
        }

        if (typeof newData.username !== "string" || !newData.username.trim()) {
            return res.status(400).json({
                message: "Fyll i ett användarnamn."
            });
        }

        if (!ROLES.includes(newData.role)) {
            return res.status(400).json({
                message: "Ogiltig eller saknad användarroll."
            });
        }

        const targetUser = await User.findById(userId);

        if (!targetUser) {
            return res.status(404).json({
                message: "Användaren existerar inte."
            });
        } 

        const isSelf = targetUser._id.toString() === req.user.userId;

        if (isSelf && newData.role !== targetUser.role) {
            return res.status(403).json({
                message: "Du får inte ändra din egen roll."
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            {
                username: newData.username.trim(),
                role: newData.role
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                message: "Användaren hittades inte."
            });
        }

        return res.status(200).json({
            message: "Användaren har uppdaterats!",
            user: updatedUser
        });

    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({
                message: "Användarnamnet är upptaget."
            });
        }

        if (err.name === "ValidationError") {
            return res.status(400).json({
                message: err.message
            });
        }

        logger.error(`Fel vid uppdatering av användare: ${err.message}`);
        
        return res.status(500).json({
            message: "Ett serverfel har inträffat!"
        });
    }
};


// Radera användare: Endast Admin har behörighet: Endast användare utan bokningar kan raderas - just nu för att förhindra framtida fel
export const deleteUser = async (req, res) => {
    try {
        const userId = req.params.id;

        if(!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({
                message: "Ogiltigt användar-ID."
            });
        }

        const targetUser = await User.findById(userId);

        if (!targetUser) {
            return res.status(404).json({
                message: "Användaren hittades inte."
            });
        }

        const isSelf = targetUser._id.toString() === req.user.userId;

        if (isSelf) {
            return res.status(403).json({
                message: "Du får inte ta bort ditt egna konto!"
            });
        }

        const hasBookings = await Booking.exists({ userId: userId });
        
        if (hasBookings) {
            return res.status(409).json({
                message: "Användaren har befintliga bokningar och kan inte raderas."
            });
        }

        await targetUser.deleteOne();

        return res.status(200).json({
            message: "Användaren har raderats!"
        });
        
    } catch (err) {
        logger.error(`Fel vid radering av användare: ${err.message}`);

        return res.status(500).json({
            message: "Ett serverfel har inträffat!"
        });
    }
};