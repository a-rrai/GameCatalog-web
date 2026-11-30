import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGameDto } from './dto/create-game.dto';
import { UpdateGameDto } from './dto/update-game.dto';

@Injectable()
export class GamesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllByUser(userId: number) {
    return this.prisma.game.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: number, dto: CreateGameDto) {
    return this.prisma.game.create({
      data: {
        title: dto.title,
        genre: dto.genre,
        platform: dto.platform,
        status: dto.status || 'Wishlist',
        rating: dto.rating ?? 8,
        notes: dto.notes || '',
        userId,
      },
    });
  }

  async update(id: number, userId: number, dto: UpdateGameDto) {
    const game = await this.prisma.game.findUnique({ where: { id } });
    if (!game) throw new NotFoundException('Data game tidak ditemukan.');
    if (game.userId !== userId) throw new ForbiddenException('Tidak memiliki akses.');

    return this.prisma.game.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: number, userId: number) {
    const game = await this.prisma.game.findUnique({ where: { id } });
    if (!game) throw new NotFoundException('Data game tidak ditemukan.');
    if (game.userId !== userId) throw new ForbiddenException('Tidak memiliki akses.');

    await this.prisma.game.delete({ where: { id } });
    return { message: 'Item berhasil dihapus' };
  }
}