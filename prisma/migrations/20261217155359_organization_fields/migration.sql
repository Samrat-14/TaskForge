-- AlterTable
ALTER TABLE "organization" ADD COLUMN     "color" TEXT DEFAULT '#4F46E5',
ADD COLUMN     "taskCounter" INTEGER NOT NULL DEFAULT 100,
ADD COLUMN     "taskPrefix" TEXT DEFAULT 'TF';
