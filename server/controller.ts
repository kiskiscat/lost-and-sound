import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  Headers,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { Database } from './database';
import type { RoomView } from '../shared/types';
import { randomInt } from 'node:crypto';
@Controller('rooms')
export class AppController {
  constructor(private readonly db: Database) {}
  private async room(id: string) {
    const room = await this.db.room.findUnique({ where: { id } });
    if (!room) throw new NotFoundException('Room not found.');
    return room;
  }
  private async host(id: string, key: string) {
    const room = await this.room(id);
    if (room.key !== key) throw new ForbiddenException('Use the owner link.');
    return room;
  }
  @Post() create() {
    return this.db.room.create({
      data: { puzzle: randomInt(3) },
      select: { id: true, key: true },
    });
  }
  @Get(':id') async view(
    @Param('id') id: string,
    @Headers('x-room-key') key: string,
  ): Promise<RoomView> {
    const room = await this.room(id);
    const base = { owner: room.key === key, puzzle: room.puzzle, guess: room.guess };
    if (room.guess === null) return base;
    const rows = await this.db.room.groupBy({
      by: ['guess'],
      where: { puzzle: room.puzzle, id: { not: id }, guess: { not: null } },
      _count: true,
    });
    return {
      ...base,
      answer: solutions[room.puzzle].room,
      source: solutions[room.puzzle].source,
      counts: [0, 1, 2, 3].map((i) => rows.find((g) => g.guess === i)?._count ?? 0),
    };
  }
  @Post(':id/guess') async guess(
    @Param('id') id: string,
    @Headers('x-room-key') key: string,
    @Body() body: Record<string, unknown>,
  ) {
    await this.host(id, key);
    const guess = body?.room;
    if (typeof guess !== 'number' || !Number.isInteger(guess) || guess < 0 || guess > 3)
      throw new BadRequestException('Choose a room on the map.');
    const result = await this.db.room.updateMany({
      where: { id, guess: null },
      data: { guess },
    });
    if (!result.count) throw new BadRequestException('This guess is already pinned.');
    return { ok: true };
  }
}
const solutions = [
  { room: 0, source: 'A stovetop kettle' },
  { room: 2, source: 'A two-note doorbell' },
  { room: 3, source: 'A dripping tap' },
];
