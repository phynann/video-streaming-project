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
import { CreateSubtitleTrackDto } from "./dto/create-subtitle-track.dto";
import { UpdateSubtitleTrackDto } from "./dto/update-subtitle-track.dto";
import { SubtitleTracksService } from "./subtitle-tracks.service";

@Controller("subtitle-tracks")
export class SubtitleTracksController {
  constructor(private readonly tracks: SubtitleTracksService) {}

  @Get()
  findAll(@Query("episodeId") episodeId?: string) {
    return this.tracks.findAll(episodeId);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.tracks.findOne(id);
  }

  @Post()
  create(@Body() data: CreateSubtitleTrackDto) {
    return this.tracks.create(data);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() data: UpdateSubtitleTrackDto) {
    return this.tracks.update(id, data);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param("id") id: string): Promise<void> {
    return this.tracks.remove(id);
  }
}
