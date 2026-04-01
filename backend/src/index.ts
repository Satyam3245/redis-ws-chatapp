import express from 'express'
import * as dotenv from 'dotenv'
dotenv.config();
import http from 'http'
const app = express();
import WebSocket , {WebSocketServer} from 'ws';
const server = http.createServer(app)
const PORT =  3000 // add env for production
const wss = new WebSocketServer({server});
import cookieParser from "cookie-parser";
import authRouter from './routes/authroutes';
import { initializeSocket } from './sockets/socketServer';

app.use(express.json())
app.use(cookieParser())
app.use('/api/v1/user/',authRouter)

initializeSocket(server);

server.listen(PORT,()=>{
    console.log('Sever is Listing !')
})
