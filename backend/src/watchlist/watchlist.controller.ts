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
import { CreateWatchlistItemDto } from "./dto/create-watchlist-item.dto";
import { UpdateWatchlistItemDto } from "./dto/update-watchlist-item.dto";
import { WatchlistService } from "./watchlist.service";

@Controller("watchlist")
export class WatchlistController {
  constructor(private readonly watchlist: WatchlistService) {}

  @Get()
  findAll(@Query("userId") userId?: string) {
    return this.watchlist.findAll(userId);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.watchlist.findOne(id);
  }

  @Post()
  create(@Body() data: CreateWatchlistItemDto) {
    return this.watchlist.create(data);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() data: UpdateWatchlistItemDto) {
    return this.watchlist.update(id, data);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param("id") id: string): Promise<void> {
    return this.watchlist.remove(id);
  }
}
