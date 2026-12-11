import { IsString, MinLength } from "class-validator";

export class CreateWatchlistItemDto {
  @IsString()
  @MinLength(1)
  userId!: string;

  @IsString()
  @MinLength(1)
  titleId!: string;
}
