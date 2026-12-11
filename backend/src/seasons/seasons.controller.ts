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
import { CreateSeasonDto } from "./dto/create-season.dto";
import { UpdateSeasonDto } from "./dto/update-season.dto";
import { SeasonsService } from "./seasons.service";

@Controller("seasons")
export class SeasonsController {
  constructor(private readonly seasons: SeasonsService) {}

  @Get()
  findAll(@Query("titleId") titleId?: string) {
    return this.seasons.findAll(titleId);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.seasons.findOne(id);
  }

  @Post()
  create(@Body() data: CreateSeasonDto) {
    return this.seasons.create(data);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() data: UpdateSeasonDto) {
    return this.seasons.update(id, data);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param("id") id: string): Promise<void> {
    return this.seasons.remove(id);
  }
}
