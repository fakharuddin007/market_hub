import { Controller, Get, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { User } from '../users/user.entity';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard) // first who you are, then what you may do
@Roles('ADMIN')
export class AdminController {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  @Get('users')
  listUsers() {
    return this.users.find({
      select: { id: true, displayName: true, email: true, isActive: true },
      order: { createdAt: 'DESC' },
      take: 20,
    });
  }
}