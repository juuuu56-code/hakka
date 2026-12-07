-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Dialect" AS ENUM ('SIXIAN', 'HAILU', 'DAPU', 'RAOPING', 'ZHAOAN');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "balance" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lesson" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "Lesson_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DialogueItem" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "dialect" "Dialect" NOT NULL,
    "position" INTEGER NOT NULL,
    "scene" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "translation" TEXT NOT NULL,
    "pinyin" TEXT NOT NULL,
    "response" TEXT NOT NULL,
    "responseMeaning" TEXT NOT NULL,
    "responsePinyin" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "audioUrl" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,

    CONSTRAINT "DialogueItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserProgress" (
    "userId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "points" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserProgress_pkey" PRIMARY KEY ("userId","day","lessonId","position")
);

-- CreateTable
CREATE TABLE "Redemption" (
    "userId" TEXT NOT NULL,
    "rewardId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "cost" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Redemption_pkey" PRIMARY KEY ("userId","rewardId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Lesson_position_key" ON "Lesson"("position");

-- CreateIndex
CREATE UNIQUE INDEX "DialogueItem_lessonId_dialect_position_key" ON "DialogueItem"("lessonId", "dialect", "position");

-- CreateIndex
CREATE UNIQUE INDEX "Redemption_code_key" ON "Redemption"("code");

-- AddForeignKey
ALTER TABLE "DialogueItem" ADD CONSTRAINT "DialogueItem_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserProgress" ADD CONSTRAINT "UserProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Redemption" ADD CONSTRAINT "Redemption_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
