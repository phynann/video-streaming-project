import {
  IsBoolean,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from "class-validator";

export class CreateSubtitleTrackDto {
  @IsString()
  @MinLength(1)
  episodeId!: string;

  @IsString()
  @Matches(/^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/)
  @MaxLength(35)
  language!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(2048)
  filePath!: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  isDefault?: boolean;
}
