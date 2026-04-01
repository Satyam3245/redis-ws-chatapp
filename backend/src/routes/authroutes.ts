import express from 'express'
import { CreateRoom, HTTPstatus, JoinRoom, LoginBody, SignupBody } from '../types/type'
import { prisma } from '../lib/prisma'
import  jwt  from 'jsonwebtoken';
import bcrypt from 'bcrypt';
const authRouter = express.Router()
const saltRounds = 10;
import * as dotenv from 'dotenv';
import { authMiddleware } from '../middleware/authmiddleware';
dotenv.config();

authRouter.post("/signup", async (req, res) => {
  const body: SignupBody = req.body;

  if (!body.email || !body.name || !body.password) {
    return res.status(HTTPstatus.BAD_REQUEST).json({
      message: "Invalid credentials. Email, name and password are required.",
    });
  }
  const hashPassword = await bcrypt.hash(body.password, saltRounds);
  try {
    const existingUser = await prisma.user.findUnique({
      where: {
        email: body.email,
      },
    });
    if (existingUser) {
      return res.status(HTTPstatus.Conflict).json({
        message: "User already exists. Please log in.",
      });
    }

    const newUser = await prisma.user.create({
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
    const token = jwt.sign({
      id : newUser.id,
      name : newUser.name,
      email : newUser.email
    },process.env.JWT_SECRET,{expiresIn:"7d"})

    res.cookie('token',token,{
      httpOnly: true,         
      // secure: true,            // HTTPS only
      
      sameSite: "strict",    
      maxAge: 24 * 60 * 60 * 1000 
    })

    return res.status(HTTPstatus.Created).json({
      message: "User created successfully.",
      user: newUser,
      token : token
    });

  } catch (error) {
    console.error("Signup error:", error);
    return res.status(HTTPstatus.Servererror).json({
      message: "Internal server error.",
    });
  }
});

authRouter.post('/login',async (req,res)=>{
    const body : LoginBody = req.body;
    if(!body.email||!body.password){
        return res.status(HTTPstatus.BAD_REQUEST).json({
            message: 'Email and password are required' 
        })
    }
    try {
        const user = await prisma.user.findUnique({
            where : {
                email : body.email
            }
        })
        if(!user){
            return res.status(HTTPstatus.Invalid).json({
                data : "Invalid email or password."
            })
        }
        const checkPassword = await bcrypt.compare(body.password,user.password)
        if (!checkPassword) {
            return res.status(HTTPstatus.Invalid).json({
                message: "Invalid email or password.",
            });
        }
      if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not defined");
      }
      const token = jwt.sign({
        id : user.id,
        name : user.name,
        email : user.email
      },process.env.JWT_SECRET,{expiresIn:"7d"})
      res.cookie("token", token, {
        httpOnly: true,          // prevents JS access (XSS protection)
        // secure: true,            // HTTPS only (true in production)
        sameSite: "strict",      // CSRF protection
        maxAge: 24 * 60 * 60 * 1000 // 1 day
      });
        return res.status(HTTPstatus.OK).json({
            message: "Login successful.",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            },
            token : token 
        })   
    } catch (error) {
        console.error("Signup error:", error);
        return res.status(HTTPstatus.Servererror).json({
            message: "Internal server error.",
        });
    }
})

authRouter.post('/create-room',authMiddleware,async (req:any,res)=>{
  const body:CreateRoom = req.body;

  if(!body.name || body.name.trim() === ""){
    return res.status(HTTPstatus.BAD_REQUEST).json({
      message: "Room name is required",
    });
  }

  try {
    const userId = req.user.id;

    const room = await prisma.chatRoom.create({
      data:{
        name:body.name,
        members : {
          create : {
            userId : userId
          }
        }
      }
    });

    return res.status(HTTPstatus.Created).json({
      message: "Room created successfully",
      roomId: room.roomId,
    });

  } catch (error) {
    console.error("Create Room Error:", error);

    return res.status(HTTPstatus.Servererror).json({
      message: "Internal server error",
    });
  }

})

authRouter.post('join-room',authMiddleware,async (req:any,res)=>{
  const {roomId} = req.body;
  const userId = req.user.id;

  if(!roomId){
   return res.status(HTTPstatus.BAD_REQUEST).json({
      message: "roomId is required",
   }); 
  }
  try {
    const room = await prisma.chatRoom.findUnique({
      where:{
        roomId : roomId
      }
    });
    
    if(!room){
      return res.status(HTTPstatus.BAD_REQUEST).json({
        message: "Room not found",
      })
    };
    await prisma.userRoom.create({
      data:{
        roomId:roomId,
        userId : userId
      }
    })
    return res.status(HTTPstatus.Created).json({
      message: "Joined room successfully",
    });

  } catch (error:any) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "User already joined this room",
      });
    }
    console.error("Join Room Error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  } 
})

authRouter.delete('/exit-room',(req,res)=>{
  
})

export default authRouter;