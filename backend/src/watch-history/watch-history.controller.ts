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
import { CreateWatchHistoryDto } from "./dto/create-watch-history.dto";
import { UpdateWatchHistoryDto } from "./dto/update-watch-history.dto";
import { WatchHistoryService } from "./watch-history.service";

@Controller("watch-history")
export class WatchHistoryController {
  constructor(private readonly history: WatchHistoryService) {}

  @Get()
  findAll(@Query("userId") userId?: string) {
    return this.history.findAll(userId);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.history.findOne(id);
  }

  @Post()
  create(@Body() data: CreateWatchHistoryDto) {
    return this.history.create(data);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() data: UpdateWatchHistoryDto) {
    return this.history.update(id, data);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param("id") id: string): Promise<void> {
    return this.history.remove(id);
  }
}
