import { Module } from "@nestjs/common";
import { SubtitleTracksController } from "./subtitle-tracks.controller";
import { SubtitleTracksService } from "./subtitle-tracks.service";

@Module({
  controllers: [SubtitleTracksController],
  providers: [SubtitleTracksService],
})
export class SubtitleTracksModule {}
