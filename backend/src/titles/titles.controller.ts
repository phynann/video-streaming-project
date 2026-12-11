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
import { ContentType } from "@prisma/client";
import { IsEnum, IsOptional } from "class-validator";
import { CreateTitleDto } from "./dto/create-title.dto";
import { UpdateTitleDto } from "./dto/update-title.dto";
import { TitlesService } from "./titles.service";

class ListTitlesQueryDto {
  @IsOptional()
  @IsEnum(ContentType)
  type?: ContentType;
}

@Controller("titles")
export class TitlesController {
  constructor(private readonly titles: TitlesService) {}

  @Get()
  findAll(@Query() query: ListTitlesQueryDto) {
    return this.titles.findAll(query.type);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.titles.findOne(id);
  }

  @Post()
  create(@Body() data: CreateTitleDto) {
    return this.titles.create(data);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() data: UpdateTitleDto) {
    return this.titles.update(id, data);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param("id") id: string): Promise<void> {
    return this.titles.remove(id);
  }
}
