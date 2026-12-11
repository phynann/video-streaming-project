import { PartialType } from "@nestjs/mapped-types";
import { CreateSubtitleTrackDto } from "./create-subtitle-track.dto";

export class UpdateSubtitleTrackDto extends PartialType(
  CreateSubtitleTrackDto,
  { skipNullProperties: false },
) {}
