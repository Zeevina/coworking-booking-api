import mongoose from "mongoose";
import { ROLES } from "../roles.js";

const userSchema = new mongoose.Schema({

    username: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ROLES,
        default: "User"
    }
});

export const User = mongoose.model("User", userSchema);