import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateSubtitleTrackDto } from "./dto/create-subtitle-track.dto";
import { UpdateSubtitleTrackDto } from "./dto/update-subtitle-track.dto";

@Injectable()
export class SubtitleTracksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(episodeId?: string) {
    return this.prisma.subtitleTrack.findMany({
      where: episodeId ? { episodeId } : undefined,
      orderBy: [{ episodeId: "asc" }, { language: "asc" }],
    });
  }

  async findOne(id: string) {
    const track = await this.prisma.subtitleTrack.findUnique({
      where: { id },
    });
    if (!track)
      throw new NotFoundException(`Subtitle track "${id}" was not found.`);
    return track;
  }

  async create(data: CreateSubtitleTrackDto) {
    await this.ensureEpisode(data.episodeId);
    return this.prisma.subtitleTrack.create({ data });
  }

  async update(id: string, data: UpdateSubtitleTrackDto) {
    if (Object.keys(data).length === 0) {
      throw new BadRequestException("Provide at least one field to update.");
    }
    const current = await this.findOne(id);
    if (data.episodeId) await this.ensureEpisode(data.episodeId);
    return this.prisma.subtitleTrack.update({
      where: { id },
      data,
      include: { episode: true },
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.subtitleTrack.delete({ where: { id } });
  }

  private async ensureEpisode(episodeId: string): Promise<void> {
    const episode = await this.prisma.episode.findUnique({
      where: { id: episodeId },
      select: { id: true },
    });
    if (!episode)
      throw new NotFoundException(`Episode "${episodeId}" was not found.`);
  }
}
