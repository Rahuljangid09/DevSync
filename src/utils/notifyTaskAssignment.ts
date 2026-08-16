import { prismaClient } from "..";

export const notifyTaskAssignment = async (assigneeId: number, taskTitle: string) => {
    await prismaClient.notification.create({
        data:{
            userId: assigneeId,
            type: "TASK_ASSIGNED",
            message: `You've been assigned to task: ${taskTitle}`
        }
    })    
};
