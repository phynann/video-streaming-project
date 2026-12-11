import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ContentType } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateEpisodeDto } from "./dto/create-episode.dto";
import { UpdateEpisodeDto } from "./dto/update-episode.dto";

@Injectable()
export class EpisodesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(seasonId?: string) {
    return this.prisma.episode.findMany({
      where: seasonId ? { seasonId } : undefined,
      include: { season: true, subtitleTracks: true },
      orderBy: [{ seasonId: "asc" }, { number: "asc" }],
    });
  }

  async findOne(id: string) {
    const episode = await this.prisma.episode.findUnique({
      where: { id },
      include: { season: true, subtitleTracks: true },
    });
    if (!episode) throw new NotFoundException(`Episode "${id}" was not found.`);
    return episode;
  }

  async create(data: CreateEpisodeDto) {
    await this.ensureSeriesSeason(data.seasonId);
    return this.prisma.episode.create({
      data,
      include: { season: true, subtitleTracks: true },
    });
  }

  async update(id: string, data: UpdateEpisodeDto) {
    if (Object.keys(data).length === 0) {
      throw new BadRequestException("Provide at least one field to update.");
    }
    await this.findOne(id);
    if (data.seasonId) await this.ensureSeriesSeason(data.seasonId);
    return this.prisma.episode.update({
      where: { id },
      data,
      include: { season: true, subtitleTracks: true },
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.episode.delete({ where: { id } });
  }

  private async ensureSeriesSeason(seasonId: string): Promise<void> {
    const season = await this.prisma.season.findUnique({
      where: { id: seasonId },
      include: { series: { select: { type: true } } },
    });
    if (!season)
      throw new NotFoundException(`Season "${seasonId}" was not found.`);
    if (season.series.type !== ContentType.SERIES) {
      throw new BadRequestException(
        "Episodes can only belong to series titles.",
      );
    }
  }
}
