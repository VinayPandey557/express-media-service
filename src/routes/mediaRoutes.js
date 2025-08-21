import express from "express";
import crypto from "crypto";
import { authMiddleware } from "../authMiddleware/auth.js";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();


const STREAM_LINK_TTL_SECONDS = process.env.STREAM_LINK_TTL_SECONDS;
const SIGNING_SECRET = process.env.SIGNING_SECRET;
const router = express.Router();




function hmacSign(input) {
return crypto.createHmac('sha256', SIGNING_SECRET).update(input).digest('hex');
}


function clientIp(req) {
const xff = (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim();
return xff || req.socket.remoteAddress || '0.0.0.0';
}

router.post("/", authMiddleware, async(req, res) => {
    try {
        const { title , type, file_url } = req.body;
        if(!title || !type || !file_url ) return res.status(400).json({ error: "title, type, file_url are required" });
        if(!['video','audio'].includes(type)) return res.status(400).json({error: "type must be video or audio"});

        const media = await prisma.mediaAsset.create({data: { title, type, file_url}});
        if(!media) return res.status(404).json({ error: "Media not found"});
        return res.status(201).json(media);
    } catch(error) {
        console.error(error);
        return res.status(500).json({error: "Internal server error"});
    }
} );

router.get("/:id/stream-url", async(req, res) => {
    try{
        const id = parseInt(req.params.id, 10);
        if(!Number.isFinite(id)) return res.status(400).json({error: "Invalid media id" })
         
        const media = await prisma.mediaAsset.findUnique({where: { id }});
        if(!media) return res.status(404).json({ error: "Media not found"});

        const now = Math.floor(Date.now() /1000 );
        const exp = now + STREAM_LINK_TTL_SECONDS; // represents the total time to stream the video
        const toSign = `${id}.${exp}`;
        const sig = hmacSign(toSign); //signature


        const url = `${req.protocol}://${req.get('host')}/stream?mid=${id}&exp=${exp}&sig=${sig}`;
        return res.json({url, expires_at: new Date(exp * 1000).toISOString()});        
        } catch(error) {
       console.error(error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});


    router.get('/stream', async (req, res) => {
    try {
    const mid = parseInt(req.query.mid, 10);
    const exp = parseInt(req.query.exp, 10);
    const sig = (req.query.sig || '').toString();
    
    
    if (!Number.isFinite(mid) || !Number.isFinite(exp) || !sig) {
    return res.status(400).json({ error: 'Invalid link parameters' });
    }
    const now = Math.floor(Date.now() / 1000);
    if (now > exp) return res.status(410).json({ error: 'Link expired' });
    const expected = hmacSign(`${mid}.${exp}`);
    if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) {
    return res.status(401).json({ error: 'Invalid signature' });
    }
    
    const media = await prisma.mediaAsset.findUnique({ where: { id: mid } });
    if (!media) return res.status(404).json({ error: 'Media not found' });
    
    const ip = clientIp(req);
    await prisma.mediaViewLog.create({ data: { media_id: mid, viewed_by_ip: ip } });
    
    return res.redirect(302, media.file_url);
    } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
    }
    });
    

export default router;





