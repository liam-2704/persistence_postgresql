import express from "express";
import validateMovie from "../middleware/validateMovie.js";
import {registerSchema, loginSchema} from "../validation/authValidation.js";
import {register, login} from "../controllers/authController.js";

const router = express.Router();

router.post("/register", validateMovie(registerSchema), register);
router.post("/login", validateMovie(loginSchema), login);

export default router;