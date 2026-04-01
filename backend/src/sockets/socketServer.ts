import WebSocket,{ WebSocketServer } from "ws";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";
import { pubClient,subClient } from "../lib/redis";
interface CustomWebSocket extends WebSocket {
    // question mark explain 
    userId? : number,
    roomId? : number
}

export function initializeSocket(server:any){
    const wss = new WebSocketServer({server});

    const rooms = new Map<number, Set<CustomWebSocket>>();

    wss.on('connection', (ws:CustomWebSocket,req)=>{
        try {
            const url = new URL(req.url!,'http://localhost');
            const token = url.searchParams.get('token');
            if(!token || !process.env.JWT_SECRET){
                ws.close();
                return
            } 
            const decoded : any = jwt.verify(token,process.env.JWT_SECRET);
    
            ws.userId = decoded.id
    
            ws.send(JSON.stringify({message: "Connected & Authenticated"}));
            // for better understading look at onmessage in frontend how we send data and parse the data 
            ws.on('message',async (data)=>{

                const parsed = JSON.parse(data.toString());
                const {type, roomId, msg} = parsed
    
                if(type==='join-room'){
                    ws.roomId = roomId
                    await subClient.subscribe(`room:${roomId}`,(message:string)=>{
                        ws.send(message)
                    })
                }
    
                if(type==='send-msg'){
                    if(!roomId||!ws.userId||!msg) return
                    const isMember = await prisma.userRoom.findUnique({
                        where:{
                            userId_roomId : {
                                userId : ws.userId,
                                roomId : roomId
                            }
                        }
                    })
                    
                    if(!isMember){
                        ws.send(JSON.stringify({error : 'Not part of this room'}));
                        return
                    }
    
                    const message = await prisma.message.create({
                        data : {
                            msg : msg as string,
                            userId : ws.userId,
                            roomId : roomId
                        }
                    })
                    const chatPayload = JSON.stringify({
                        type: "new-message",
                        userId: ws.userId,
                        msg
                    });
                    await pubClient.publish(`room:${roomId}`,chatPayload);
                
                }
                if(type==='leave'){
                    if(ws.roomId){
                        await subClient.unsubscribe(`room:${ws.roomId}`)
                    }
                    ws.roomId = undefined
                }
    
                ws.on("close", async() => {
                    if(ws.roomId){
                        await subClient.unsubscribe(`room:${ws.roomId}`)
                    }
                    console.log("Client Disconnected");
                });
    
    
            })
        } catch (error) {
            ws.close();
        }
        
    })
}