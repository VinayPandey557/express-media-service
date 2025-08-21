import { PrismaClient } from "@prisma/client";
import express from "express"
import jwt from "jsonwebtoken"
import bcrypt from 'bcrypt'


const JWT_SECRET = process.env.JWT_SECRET;



const router = express.Router();

const prisma = new PrismaClient();



function signToken(payload, expiresIn = '60m') {
return jwt.sign(payload, JWT_SECRET, { algorithm: 'HS256', expiresIn });
}




router.post("/auth/signup", async (req, res) => {
   try {
    const { email, password  } = req.body;
    if(!email || !password) return res.status(400).json({ error: 'email and password is required'});
     


    const existingUser = await prisma.adminUser.findUnique({ where:{ email }} );
    console.log(existingUser);

    if(existingUser) return res.status(400).json({ error: "Email is already registered" });
    

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.adminUser.create({ data: { email, hashedPassword: hashed }});
    console.log("User is created: ", user);

    return res.status(201).json({ id: user.id, email: user.email });
    
   } catch(error){
    console.log(error);
    return res.status(500).json({error: "Internal server error"});
   }
    
});



router.post("/auth/signin", async (req, res) => {
   try {
     const { email, password  } = req.body;
    if(!email || !password) return res.status(400).json({ error: 'email and password is required'});

    const user = await prisma.adminUser.findUnique({ where:{ email }} );
    console.log(user);

    if(!user) return res.status(400).json({ error: "Invalid email or password" });
    
    const comaprePassword = await bcrypt.compare(password,user.hashedPassword);
    if(!comaprePassword) return res.status(401).json({ error: "Invalid credentials "});
    const token = signToken({id:user.id, email:user.email });
    return res.status(200).json({ id: user.id, email: user.email, token});
   } catch(error){
    console.log(error);
    return res.status(500).json({error: "Internal server error"});
   }
    
});

export default router;


