import { Request, Response } from "express";
import { prismaClient } from "..";
import { AppError } from "../utils/AppError";

export const getNotifications = async (req: Request, res: Response) => {
    const notifications = await prismaClient.notification.findMany({
        where: {
            userId: req.userId
        },
        orderBy:{
            createdAt:"desc"
        }
    })
    res.json(notifications);
}

export const markAsRead = async (req:Request, res:Response)=>{
    const notificationId = Number(req.params.id);
    const notification = await prismaClient.notification.findUnique({
        where:{
            id:notificationId
        }
    })
    if(!notification){
        throw new AppError("Notification not found",404);
    }
    if(notification.userId !== req.userId){
        throw new AppError("You are not authorized to perform this action",403);
    }
    const updatedNotification = await prismaClient.notification.update({
        where:{id:notificationId},
        data:{read:true}
    })
    res.json(updatedNotification);
}