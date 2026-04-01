import jwt, { JwtPayload } from 'jsonwebtoken'
import cookie from "cookie"
import * as dotenv from 'dotenv'
dotenv.config();
export const socketMiddleware = (socket:any,next:any)=>{
    const rawCookie = socket.handshake.headers.cookie;
    if(!rawCookie){
        return next(new Error('Unauthorized - No cookies'))
    }
    const parsedCookies = cookie.parse(rawCookie)
    const token = parsedCookies.token
    if(!token){
        return next(new Error("Unauthorized - No token"))
    }
    if (!process.env.JWT_SECRET) {
        return next(new Error("Server config error"));
    }
    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        ) as JwtPayload;
        socket.data.user = decoded
    } catch (error) {
        return next(new Error('Unauthorized - Invalid token'))
    }
}
