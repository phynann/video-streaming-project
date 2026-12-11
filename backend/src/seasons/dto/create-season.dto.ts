import { Type } from "class-transformer";
import {
  IsInt,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from "class-validator";

export class CreateSeasonDto {
  @IsString()
  @MinLength(1)
  titleId!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  number!: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  title?: string;
}
