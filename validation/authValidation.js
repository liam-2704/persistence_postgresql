import Joi from "joi";

export const registerSchema = Joi.object ({
    email: Joi.string().trim().lowercase().email().max(255).required(),
    password: Joi.string().min(8).max(128).required(),
}).unknown(false);

export const loginSchema = Joi.object ({
    email: Joi.string().trim().lowercase().email().max(255).required(),
    password: Joi.string().min(1).max(128).required(),
}).unknown(false);