import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { EpisodesModule } from "./episodes/episodes.module";
import { PrismaModule } from "./prisma/prisma.module";
import { SeasonsModule } from "./seasons/seasons.module";
import { SubtitleTracksModule } from "./subtitle-tracks/subtitle-tracks.module";
import { TitlesModule } from "./titles/titles.module";
import { UsersModule } from "./users/users.module";
import { WatchlistModule } from "./watchlist/watchlist.module";
import { WatchHistoryModule } from "./watch-history/watch-history.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    UsersModule,
    TitlesModule,
    EpisodesModule,
    SeasonsModule,
    SubtitleTracksModule,
    WatchlistModule,
    WatchHistoryModule,
  ],
})
export class AppModule {}
