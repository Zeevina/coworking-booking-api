import express from "express";
import * as controller from "../controllers/bookingController.js";
import * as authentication from "../middleware/authMiddleware.js";
import { authorizePermission } from "../middleware/authPermission.js";

const router = express.Router();

// Skapa bokningar: User och Admin har behörighet
router.post("/", authentication.authenticateToken, authorizePermission("createBooking"), controller.createBooking);

// Läsa bokningar: User kan se sina, Admin kan se alla
router.get("/", authentication.authenticateToken, authorizePermission("readOwnBookings"), controller.getBookings);
router.get("/:id", authentication.authenticateToken, authorizePermission("readOwnBookings"), controller.getBookingById);

// Uppdatera bokningar: User kan ändra sina - Admin kan ändra alla
router.put("/:id", authentication.authenticateToken, authorizePermission("updateOwnBookings"), controller.updateBooking);

// Radera bokningar: User kan ta bort sina - Admin kan ta bort alla
router.delete("/:id", authentication.authenticateToken, authorizePermission("deleteOwnBookings"), controller.deleteBooking);

export default router;