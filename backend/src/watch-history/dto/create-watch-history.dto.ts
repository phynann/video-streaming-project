import { Type } from "class-transformer";
import { IsInt, IsString, Min, MinLength, ValidateIf } from "class-validator";

export class CreateWatchHistoryDto {
  @IsString()
  @MinLength(1)
  userId!: string;

  @IsString()
  @MinLength(1)
  episodeId!: string;

  @ValidateIf((_, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(0)
  lastPositionSeconds?: number;
}
