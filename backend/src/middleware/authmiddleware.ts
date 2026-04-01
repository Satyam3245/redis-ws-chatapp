import { Request, Response } from "express"
import { NextFunction } from "express";
import { HTTPstatus } from "../types/type";
import jwt ,{JwtPayload} from 'jsonwebtoken'
import { prisma } from '../lib/prisma'
import * as dotenv from 'dotenv';
dotenv.config();

// Avoid DB hit on every request because if user is trusted we do not have to make db call we can store this  

export const authMiddleware = async (req:Request,res:Response,next:NextFunction)=>{
    const token = req.cookies.token;
    if(!token){
        return res.status(HTTPstatus.Invalid).json({
            message: "Unauthorized"
        })
    }
    if(!process.env.JWT_SECRET){
        throw new Error("JWT_SECRET is not defined")
    }
    try {
        const decoded = jwt.verify(token,process.env.JWT_SECRET)as JwtPayload;
        const user = await prisma.user.findUnique({
            where:{
                id:decoded.id
            }
        });
        if(!user){
            return res.status(404).json({ message: "User not found" }); 
        }
        // @ts-ignore
        req.user  = decoded
        next()
    } catch (error) {
        return res.status(HTTPstatus.Invalid).json({
            message: "Invalid token",
        });
    }
}