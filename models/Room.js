import mongoose from "mongoose";

const roomSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    capacity: {
        type: Number,
        required: true,
        min: 1
    },
    type: {
        type: String,
        enum: ["workspace", "conference"],
        required: true
    }
});

export const Room = mongoose.model("Room", roomSchema);

