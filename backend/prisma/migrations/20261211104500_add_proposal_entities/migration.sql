CREATE TYPE "EpisodeProcessingStatus" AS ENUM ('PENDING', 'PROCESSING', 'READY', 'FAILED');

ALTER TABLE "User" ADD COLUMN "username" TEXT;
UPDATE "User"
SET "username" = CASE "email"
    WHEN 'admin@costream.demo' THEN 'costream_admin'
    WHEN 'viewer@costream.demo' THEN 'demo_viewer'
    ELSE 'user_' || md5("id")
END;
ALTER TABLE "User" ALTER COLUMN "username" SET NOT NULL;
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

CREATE TABLE "Season" (
    "id" TEXT NOT NULL,
    "titleId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "title" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Season_pkey" PRIMARY KEY ("id")
);

INSERT INTO "Season" ("id", "titleId", "number", "createdAt", "updatedAt")
SELECT 'season-' || "titleId" || '-' || "seasonNumber",
       "titleId",
       "seasonNumber",
       CURRENT_TIMESTAMP,
       CURRENT_TIMESTAMP
FROM "Episode"
GROUP BY "titleId", "seasonNumber";

ALTER TABLE "Episode"
    ADD COLUMN "seasonId" TEXT,
    ADD COLUMN "processingStatus" "EpisodeProcessingStatus" NOT NULL DEFAULT 'PENDING',
    ADD COLUMN "sourceVideoPath" TEXT,
    ADD COLUMN "playbackVideoPath" TEXT,
    ADD COLUMN "thumbnailPath" TEXT;

UPDATE "Episode" AS episode
SET "seasonId" = season."id"
FROM "Season" AS season
WHERE season."titleId" = episode."titleId"
  AND season."number" = episode."seasonNumber";

ALTER TABLE "Episode" ALTER COLUMN "seasonId" SET NOT NULL;
ALTER TABLE "Episode" DROP CONSTRAINT "Episode_titleId_fkey";
DROP INDEX "Episode_titleId_seasonNumber_episodeNumber_key";
DROP INDEX "Episode_titleId_seasonNumber_idx";
ALTER TABLE "Episode"
    RENAME COLUMN "episodeNumber" TO "number";
ALTER TABLE "Episode"
    DROP COLUMN "titleId",
    DROP COLUMN "seasonNumber";

CREATE TABLE "SubtitleTrack" (
    "id" TEXT NOT NULL,
    "episodeId" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SubtitleTrack_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "WatchHistory" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "episodeId" TEXT NOT NULL,
    "lastPositionSeconds" INTEGER NOT NULL DEFAULT 0,
    "lastWatchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WatchHistory_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Season_titleId_number_key" ON "Season"("titleId", "number");
CREATE UNIQUE INDEX "Episode_seasonId_number_key" ON "Episode"("seasonId", "number");
CREATE UNIQUE INDEX "SubtitleTrack_episodeId_language_key"
    ON "SubtitleTrack"("episodeId", "language");
CREATE UNIQUE INDEX "WatchHistory_userId_episodeId_key"
    ON "WatchHistory"("userId", "episodeId");
CREATE INDEX "WatchHistory_userId_lastWatchedAt_idx"
    ON "WatchHistory"("userId", "lastWatchedAt");

ALTER TABLE "Season" ADD CONSTRAINT "Season_titleId_fkey"
    FOREIGN KEY ("titleId") REFERENCES "Title"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Episode" ADD CONSTRAINT "Episode_seasonId_fkey"
    FOREIGN KEY ("seasonId") REFERENCES "Season"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SubtitleTrack" ADD CONSTRAINT "SubtitleTrack_episodeId_fkey"
    FOREIGN KEY ("episodeId") REFERENCES "Episode"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WatchHistory" ADD CONSTRAINT "WatchHistory_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WatchHistory" ADD CONSTRAINT "WatchHistory_episodeId_fkey"
    FOREIGN KEY ("episodeId") REFERENCES "Episode"("id") ON DELETE CASCADE ON UPDATE CASCADE;
