import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { CreateEpisodeDto } from "./dto/create-episode.dto";
import { UpdateEpisodeDto } from "./dto/update-episode.dto";
import { EpisodesService } from "./episodes.service";

@Controller("episodes")
export class EpisodesController {
  constructor(private readonly episodes: EpisodesService) {}

  @Get()
  findAll(@Query("seasonId") seasonId?: string) {
    return this.episodes.findAll(seasonId);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.episodes.findOne(id);
  }

  @Post()
  create(@Body() data: CreateEpisodeDto) {
    return this.episodes.create(data);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() data: UpdateEpisodeDto) {
    return this.episodes.update(id, data);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param("id") id: string): Promise<void> {
    return this.episodes.remove(id);
  }
}
