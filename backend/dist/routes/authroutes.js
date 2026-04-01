"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const type_1 = require("../types/type");
const prisma_1 = require("../lib/prisma");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const authRouter = express_1.default.Router();
const saltRounds = 10;
const dotenv = __importStar(require("dotenv"));
const authmiddleware_1 = require("../middleware/authmiddleware");
dotenv.config();
authRouter.post("/signup", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const body = req.body;
    if (!body.email || !body.name || !body.password) {
        return res.status(type_1.HTTPstatus.BAD_REQUEST).json({
            message: "Invalid credentials. Email, name and password are required.",
        });
    }
    const hashPassword = yield bcrypt_1.default.hash(body.password, saltRounds);
    try {
        const existingUser = yield prisma_1.prisma.user.findUnique({
            where: {
                email: body.email,
            },
        });
        if (existingUser) {
            return res.status(type_1.HTTPstatus.Conflict).json({
                message: "User already exists. Please log in.",
            });
        }
        const newUser = yield prisma_1.prisma.user.create({
            data: {
                name: body.name,
                email: body.email,
                password: hashPassword,
            },
            select: {
                id: true,
                name: true,
                email: true,
            },
        });
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not defined");
        }
        const token = jsonwebtoken_1.default.sign({
            id: newUser.id,
            name: newUser.name,
            email: newUser.email
        }, process.env.JWT_SECRET, { expiresIn: "7d" });
        res.cookie('token', token, {
            httpOnly: true,
            // secure: true,            // HTTPS only
            sameSite: "strict",
            maxAge: 24 * 60 * 60 * 1000
        });
        return res.status(type_1.HTTPstatus.Created).json({
            message: "User created successfully.",
            user: newUser,
            token: token
        });
    }
    catch (error) {
        console.error("Signup error:", error);
        return res.status(type_1.HTTPstatus.Servererror).json({
            message: "Internal server error.",
        });
    }
}));
authRouter.post('/login', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const body = req.body;
    if (!body.email || !body.password) {
        return res.status(type_1.HTTPstatus.BAD_REQUEST).json({
            message: 'Email and password are required'
        });
    }
    try {
        const user = yield prisma_1.prisma.user.findUnique({
            where: {
                email: body.email
            }
        });
        if (!user) {
            return res.status(type_1.HTTPstatus.Invalid).json({
                data: "Invalid email or password."
            });
        }
        const checkPassword = yield bcrypt_1.default.compare(body.password, user.password);
        if (!checkPassword) {
            return res.status(type_1.HTTPstatus.Invalid).json({
                message: "Invalid email or password.",
            });
        }
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not defined");
        }
        const token = jsonwebtoken_1.default.sign({
            id: user.id,
            name: user.name,
            email: user.email
        }, process.env.JWT_SECRET, { expiresIn: "7d" });
        res.cookie("token", token, {
            httpOnly: true, // prevents JS access (XSS protection)
            // secure: true,            // HTTPS only (true in production)
            sameSite: "strict", // CSRF protection
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        });
        return res.status(type_1.HTTPstatus.OK).json({
            message: "Login successful.",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            },
            token: token
        });
    }
    catch (error) {
        console.error("Signup error:", error);
        return res.status(type_1.HTTPstatus.Servererror).json({
            message: "Internal server error.",
        });
    }
}));
authRouter.post('/create-room', authmiddleware_1.authMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    res.json({
        user: req.user,
        message: "Protected route accessed",
    });
}));
authRouter.post('join-room', authmiddleware_1.authMiddleware, (req, res) => {
});
exports.default = authRouter;
