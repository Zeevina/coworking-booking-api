import express from "express";
import * as controller from "../controllers/roomController.js";
import * as authentication from "../middleware/authMiddleware.js";
import { authorizePermission } from "../middleware/authPermission.js"

const router = express.Router();

// Läsa rum: tillgängligt för User och Admin
router.get("/", authentication.authenticateToken, authorizePermission("readRooms"), controller.getRooms);
router.get("/:id", authentication.authenticateToken, authorizePermission("readRooms"), controller.getRoomById);

// Hantera rum: Kräver högre behörighet - Admin
router.post("/", authentication.authenticateToken, authorizePermission("createRoom"), controller.createRoom);
router.put("/:id", authentication.authenticateToken, authorizePermission("updateRoom"), controller.updateRoom);
router.delete("/:id", authentication.authenticateToken, authorizePermission("deleteRoom"), controller.deleteRoom);

export default router;