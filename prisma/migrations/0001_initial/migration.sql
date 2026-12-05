-- CreateTable
CREATE TABLE "Room" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "key" TEXT NOT NULL,
    "puzzle" INTEGER NOT NULL,
    "guess" INTEGER
);

-- CreateIndex
CREATE UNIQUE INDEX "Room_key_key" ON "Room"("key");
