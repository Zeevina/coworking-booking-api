import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { logger } from "../logger.js";

export async function authenticateToken(req, res, next) {
    const header = req.get("Authorization") ?? "";
    const [scheme, token] = header.split(" ");

    if (scheme !== "Bearer" || !token ) {
        return res.status(401).json({
            message: "Åtkomst nekad. Felaktigt eller saknad token."
        });
    }

    let decoded;

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);

    } catch (err) {
        return res.status(401).json({
            message: "Ogiltig eller utgången token."
        });
    }

    try {
        const user = await User.findById(decoded.userId).select("role");

        if (!user) {
            return res.status(401).json({
                message: "Användaren existerar inte."
            });
        }

        req.user = {
            userId: user._id.toString(),
            role: user.role
        };

        next();

    } catch(err) {
        logger.error(`Fel vid autentisering: ${err.message}`);

        return res.status(500).json({
            message: "Ett serverfel har inträffat!"
        });
    }
}