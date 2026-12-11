import { EpisodeProcessingStatus } from "@prisma/client";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsInt,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from "class-validator";

export class CreateEpisodeDto {
  @IsString()
  @MinLength(1)
  seasonId!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  number!: number;

  @IsString()
  @MinLength(1)
  @MaxLength(160)
  title!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  description!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  durationMinutes!: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(EpisodeProcessingStatus)
  processingStatus?: EpisodeProcessingStatus;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(2048)
  sourceVideoPath?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(2048)
  playbackVideoPath?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(2048)
  thumbnailPath?: string;
}
