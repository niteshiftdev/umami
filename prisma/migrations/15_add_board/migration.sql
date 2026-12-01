-- CreateTable
CREATE TABLE "board" (
    "board_id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "widgets" JSONB NOT NULL DEFAULT '[]',
    "user_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),

    CONSTRAINT "board_pkey" PRIMARY KEY ("board_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "board_board_id_key" ON "board"("board_id");

-- CreateIndex
CREATE INDEX "board_user_id_idx" ON "board"("user_id");

-- CreateIndex
CREATE INDEX "board_created_at_idx" ON "board"("created_at");
