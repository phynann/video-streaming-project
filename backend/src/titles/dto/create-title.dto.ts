import { ContentType } from "@prisma/client";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from "class-validator";

export class CreateTitleDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  title!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  description!: string;

  @IsEnum(ContentType)
  type!: ContentType;

  @Type(() => Number)
  @IsInt()
  @Min(1888)
  @Max(new Date().getFullYear() + 5)
  year!: number;

  @IsString()
  @MinLength(1)
  @MaxLength(30)
  rating!: string;

  @Type(() => Number)
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0)
  @Max(10)
  score!: number;

  @ValidateIf((_, value) => value !== undefined)
  @Type(() => Number)
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0)
  popularity?: number;

  @IsString()
  @MinLength(1)
  @MaxLength(60)
  genre!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  artClass!: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  featured?: boolean;

  @ValidateIf((_, value) => value !== undefined && value !== null)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  runtimeMinutes?: number | null;
}
