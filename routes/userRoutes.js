import express from "express";
import * as controller from "../controllers/userController.js";
import * as authentication from "../middleware/authMiddleware.js";
import { authorizePermission } from "../middleware/authPermission.js";

const router = express.Router();

// Hämta användare: Behörighet krävs - Admin
router.get("/", authentication.authenticateToken, authorizePermission("readUsers"), controller.getUsers);
router.get("/:id", authentication.authenticateToken, authorizePermission("readUsers"), controller.getUserById);

// Uppdatera användare: Behörighet krävs - Admin
router.put("/:id", authentication.authenticateToken, authorizePermission("updateUser"), controller.updateUser);

// Radera användare: Behörighet krävs - Admin
router.delete("/:id", authentication.authenticateToken, authorizePermission("deleteUser"), controller.deleteUser);

export default router;