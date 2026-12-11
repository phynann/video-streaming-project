import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateWatchlistItemDto } from "./dto/create-watchlist-item.dto";
import { UpdateWatchlistItemDto } from "./dto/update-watchlist-item.dto";

@Injectable()
export class WatchlistService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId?: string) {
    return this.prisma.watchlistItem.findMany({
      where: userId ? { userId } : undefined,
      include: { title: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.watchlistItem.findUnique({
      where: { id },
      include: { title: true },
    });
    if (!item)
      throw new NotFoundException(`Watchlist item "${id}" was not found.`);
    return item;
  }

  async create(data: CreateWatchlistItemDto) {
    await this.ensureReferences(data.userId, data.titleId);
    return this.prisma.watchlistItem.create({
      data,
      include: { title: true },
    });
  }

  async update(id: string, data: UpdateWatchlistItemDto) {
    if (Object.keys(data).length === 0) {
      throw new BadRequestException("Provide at least one field to update.");
    }
    const current = await this.findOne(id);
    await this.ensureReferences(
      data.userId ?? current.userId,
      data.titleId ?? current.titleId,
    );
    return this.prisma.watchlistItem.update({
      where: { id },
      data,
      include: { title: true },
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.watchlistItem.delete({ where: { id } });
  }

  private async ensureReferences(
    userId: string,
    titleId: string,
  ): Promise<void> {
    const [user, title] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { id: true },
      }),
      this.prisma.title.findUnique({
        where: { id: titleId },
        select: { id: true },
      }),
    ]);
    if (!user) throw new NotFoundException(`User "${userId}" was not found.`);
    if (!title)
      throw new NotFoundException(`Title "${titleId}" was not found.`);
  }
}
