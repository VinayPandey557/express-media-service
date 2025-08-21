import jwt from "jsonwebtoken";
const JWT_SECRET = process.env.JWT_SECRET;
import { PrismaClient } from "@prisma/client";


const prisma =  new PrismaClient();



export const authMiddleware = async () =>  {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if(!token) {
        return resizeBy.status(401).json({
            error: 'Access token required'
        });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

   const user = await prisma.adminUser.findOne({email: decoded.email});
   if(!user) return res.status(401).json({message: "Invalid token"});
   req.user = { id: user._id, email: user.email};
   next();
  } catch(e) {
    return res.status(403).json({
        message: "Incorrect creds";
    })
  }
} 
