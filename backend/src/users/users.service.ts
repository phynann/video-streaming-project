import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";

const publicUserFields = {
  id: true,
  email: true,
  username: true,
  displayName: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({
      select: publicUserFields,
      orderBy: { createdAt: "desc" },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: publicUserFields,
    });
    if (!user) throw new NotFoundException(`User "${id}" was not found.`);
    return user;
  }

  create(data: CreateUserDto) {
    return this.prisma.user.create({ data, select: publicUserFields });
  }

  async update(id: string, data: UpdateUserDto) {
    if (Object.keys(data).length === 0) {
      throw new BadRequestException("Provide at least one field to update.");
    }
    await this.findOne(id);
    return this.prisma.user.update({
      where: { id },
      data,
      select: publicUserFields,
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.user.delete({ where: { id } });
  }
}
