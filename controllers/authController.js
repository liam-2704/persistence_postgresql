import bcrypt from "bcrypt";
import * as userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";

const SALT_ROUNDS = 10;

export async function register (req, res, next) {
    try {
        const {email, password} = req.body;
        const existingUser = await userModel.findByEmail(email);
        if (existingUser) {
            return res.status(409).json({error: "Email is already registered."});
        }

        const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
        const createUser = await userModel.create({
            email,
            passwordHash,
            role: "user",
        });

        res.status(201).json(createUser);
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({error: "Email is already registered."});
        } next(error);
    }
}

export async function login (req, res, next ) {
    try {
        const {email, password} = req.body;

        const user = await userModel.findByEmail(email);
        if (!user) {
            return res.status(401).json({error: "Invalid email or password"});
        }

        const passwordMatches = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatches) {
            return res.status(401).json({error: "Invalid email or password"});
        }

        const payload = {
            id: user.id,
            email: user.email,
            role: user.role,
        };

        const token = jwt.sign(payload, getJwtSecret(), {
            expiresIn: process.env.JWT_EXPRESS_IN || "1h",
        });

        res.json ({
            token,
            user: payload,
        });
    } catch(error) {
        next(error);
    }
}