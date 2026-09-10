import express from 'express';
import { Request, Response } from 'express';
import { PrismaClient } from './generated/prisma/client';
import rootRouter from './routes';
import 'dotenv/config';
import { errorHandler } from './middlewares/errorHandler';
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api',rootRouter);

app.get("/",(req:Request,res:Response)=>{
    res.send("Server is running!");
})

app.use(errorHandler);

export const prismaClient = new PrismaClient({
    log:['query']
})

app.listen(3000,()=>{
    console.log("Server is running on port 3000");
})

