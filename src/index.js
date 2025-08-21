import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import authRoutes from "./routes/authRoutes.js"
import mediaRoutes from "./routes/mediaRoutes.js"



dotenv.config();

const PORT = process.env.PORT || 3000;


const app = express();
app.use(express.json());
app.use(cors());






app.get("/", (req, res) => {
    res.send("Backend is running smoothly");
})

app.use("/api", authRoutes)
app.use("/media", mediaRoutes)


app.listen(PORT, () => {
    console.log(`Media service is listening on http://localhost:${PORT}`);
})




