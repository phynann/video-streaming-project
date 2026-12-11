import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ContentType } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateTitleDto } from "./dto/create-title.dto";
import { UpdateTitleDto } from "./dto/update-title.dto";

@Injectable()
export class TitlesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(type?: ContentType) {
    return this.prisma.title.findMany({
      where: type ? { type } : undefined,
      include: {
        seasons: { include: { episodes: { orderBy: { number: "asc" } } } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async findOne(id: string) {
    const title = await this.prisma.title.findUnique({
      where: { id },
      include: {
        seasons: { include: { episodes: { orderBy: { number: "asc" } } } },
      },
    });
    if (!title) throw new NotFoundException(`Title "${id}" was not found.`);
    return title;
  }

  async create(data: CreateTitleDto) {
    this.validateTypeFields(data.type, data.runtimeMinutes);
    return this.prisma.title.create({ data });
  }

  async update(id: string, data: UpdateTitleDto) {
    if (Object.keys(data).length === 0) {
      throw new BadRequestException("Provide at least one field to update.");
    }
    const current = await this.findOne(id);
    const type = data.type ?? current.type;
    const runtimeMinutes =
      data.runtimeMinutes === undefined
        ? current.runtimeMinutes
        : data.runtimeMinutes;
    this.validateTypeFields(type, runtimeMinutes ?? undefined);
    if (
      current.type === ContentType.SERIES &&
      type === ContentType.MOVIE &&
      current.seasons.some((season) => season.episodes.length > 0)
    ) {
      throw new BadRequestException(
        "Remove all series episodes before changing its type to MOVIE.",
      );
    }
    return this.prisma.title.update({ where: { id }, data });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.title.delete({ where: { id } });
  }

  private validateTypeFields(
    type: ContentType,
    runtimeMinutes?: number | null,
  ): void {
    if (type === ContentType.MOVIE && runtimeMinutes == null) {
      throw new BadRequestException("Movie titles require runtimeMinutes.");
    }
    if (type === ContentType.SERIES && runtimeMinutes != null) {
      throw new BadRequestException(
        "Series titles cannot have runtimeMinutes.",
      );
    }
  }
}
