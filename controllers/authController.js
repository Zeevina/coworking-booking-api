import jwt from "jsonwebtoken"
import bcrypt from "bcrypt";
import { User } from "../models/User.js";
import { logger } from "../logger.js";

export const registerUser = async (req, res) => {
    try {
        const { username, password } = req.body ?? {};

        if (
            typeof username !== "string" ||
            !username.trim() ||
            typeof password !== "string" ||
            !password
        ) {
            return res.status(400).json({
                message: "Användarnamn och lösenord krävs."
            });
        }

        const existingUser = await User.findOne({
            username: username.trim()
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Användare existerar redan"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            username: username.trim(),
            password: hashedPassword,
            role: "User"
        });

        return res.status(201).json({
            message: "Ny användare har registrerats!",
            user: {
                id: newUser._id,
                username: newUser.username,
                role: newUser.role
            }
        });        
    } catch (err) {
        if(err.code === 11000) {
            return res.status(409).json({
                message: "Användarnamn upptaget!"
            });
        }

        logger.error(`Något gick fel vid registrering: ${err.message}`);

        return res.status(500).json({
            message: "Ett serverfel inträffade!"
        });
    }
};

export const loginUser = async (req, res) => {
    try {
        const { username, password } = req.body ?? {};

        //Kontrollera att användaren skickar rätt typ av uppgifter
        if (
            typeof username != "string" ||
            !username.trim() ||
            typeof password !== "string" ||
            !password
        ) {
            return res.status(400).json({
                message: "Användarnamn och lösenord krävs!"
            });
        }

        // Leta efter användaren i databasen
        const user = await User.findOne({                           //User.findOne() letar efter användarnamnet i MongoDB
            username: username.trim()
        });

        if (!user) {
            return res.status(401).json({
                message: "Felaktigt användarnamn eller lösenord."
            });
        }

        // Jämför lösenordet med den sparade hashen
        const matchingPassword = await bcrypt.compare(              //bcrypt.compare() kontrollerar om lösenordet är korrekt. TRUE/FALSE returneras
            password,
            user.password
        );

        if (!matchingPassword) {
            return res.status(401).json({
                message: "Felaktigt användarnamn eller lösenord."
            });
        }

        // Skapa JWT-token
        const token = jwt.sign(                                     //jwt.sign() skapar en signerad token
            {
                userId: user._id.toString(),
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.status(200).json({
            message: "Inloggningen lyckades!",
            token
        });

    } catch (err) {
        logger.error(`Fel vid inloggning: ${err.message}`);

        return res.status(500).json({
            message: "Ett serverfel har inträffat!"
        });
    }
};