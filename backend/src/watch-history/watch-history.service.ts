import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateWatchHistoryDto } from "./dto/create-watch-history.dto";
import { UpdateWatchHistoryDto } from "./dto/update-watch-history.dto";

@Injectable()
export class WatchHistoryService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId?: string) {
    return this.prisma.watchHistory.findMany({
      where: userId ? { userId } : undefined,
      include: { episode: { include: { season: true, subtitleTracks: true } } },
      orderBy: { lastWatchedAt: "desc" },
    });
  }

  async findOne(id: string) {
    const history = await this.prisma.watchHistory.findUnique({
      where: { id },
      include: { episode: { include: { season: true, subtitleTracks: true } } },
    });
    if (!history)
      throw new NotFoundException(`Watch history "${id}" was not found.`);
    return history;
  }

  async create(data: CreateWatchHistoryDto) {
    await this.ensureReferences(data.userId, data.episodeId);
    return this.prisma.watchHistory.create({
      data,
      include: { episode: { include: { season: true, subtitleTracks: true } } },
    });
  }

  async update(id: string, data: UpdateWatchHistoryDto) {
    if (Object.keys(data).length === 0) {
      throw new BadRequestException("Provide at least one field to update.");
    }
    const current = await this.findOne(id);
    await this.ensureReferences(
      data.userId ?? current.userId,
      data.episodeId ?? current.episodeId,
    );
    return this.prisma.watchHistory.update({
      where: { id },
      data: { ...data, lastWatchedAt: new Date() },
      include: { episode: { include: { season: true, subtitleTracks: true } } },
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.watchHistory.delete({ where: { id } });
  }

  private async ensureReferences(
    userId: string,
    episodeId: string,
  ): Promise<void> {
    const [user, episode] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { id: true },
      }),
      this.prisma.episode.findUnique({
        where: { id: episodeId },
        select: { id: true },
      }),
    ]);
    if (!user) throw new NotFoundException(`User "${userId}" was not found.`);
    if (!episode)
      throw new NotFoundException(`Episode "${episodeId}" was not found.`);
  }
}
