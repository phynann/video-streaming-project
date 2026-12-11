import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ContentType } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateSeasonDto } from "./dto/create-season.dto";
import { UpdateSeasonDto } from "./dto/update-season.dto";

@Injectable()
export class SeasonsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(titleId?: string) {
    return this.prisma.season.findMany({
      where: titleId ? { titleId } : undefined,
      include: { episodes: { orderBy: { number: "asc" } } },
      orderBy: [{ titleId: "asc" }, { number: "asc" }],
    });
  }

  async findOne(id: string) {
    const season = await this.prisma.season.findUnique({
      where: { id },
      include: { episodes: { orderBy: { number: "asc" } } },
    });
    if (!season) throw new NotFoundException(`Season "${id}" was not found.`);
    return season;
  }

  async create(data: CreateSeasonDto) {
    await this.ensureSeries(data.titleId);
    return this.prisma.season.create({
      data,
      include: { episodes: true },
    });
  }

  async update(id: string, data: UpdateSeasonDto) {
    if (Object.keys(data).length === 0) {
      throw new BadRequestException("Provide at least one field to update.");
    }
    await this.findOne(id);
    if (data.titleId) await this.ensureSeries(data.titleId);
    return this.prisma.season.update({
      where: { id },
      data,
      include: { episodes: { orderBy: { number: "asc" } } },
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.season.delete({ where: { id } });
  }

  private async ensureSeries(titleId: string): Promise<void> {
    const title = await this.prisma.title.findUnique({
      where: { id: titleId },
      select: { type: true },
    });
    if (!title)
      throw new NotFoundException(`Title "${titleId}" was not found.`);
    if (title.type !== ContentType.SERIES) {
      throw new BadRequestException(
        "Seasons can only belong to series titles.",
      );
    }
  }
}
