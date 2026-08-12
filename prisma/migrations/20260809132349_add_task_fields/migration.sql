-- CreateEnum
CREATE TYPE "public"."TaskPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- AlterTable
ALTER TABLE "public"."tasks" ADD COLUMN     "deadline" TIMESTAMP(3),
ADD COLUMN     "priority" "public"."TaskPriority" NOT NULL DEFAULT 'LOW';
