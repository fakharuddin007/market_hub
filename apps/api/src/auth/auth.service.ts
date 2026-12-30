import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { compare, hash } from 'bcryptjs';
import { QueryFailedError, Repository } from 'typeorm';
import { Role } from '../roles/role.entity';
import { User } from '../users/user.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Role) private readonly roles: Repository<Role>,
                             private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    // The server picks the role. The request cannot.
    const customer = await this.roles.findOneByOrFail({ code: 'CUSTOMER' });

    const user = this.users.create({
      displayName: dto.displayName,
      email: dto.email,
      passwordHash: await hash(dto.password, 12),
      roles: [customer],
    });

    try {
      await this.users.save(user);
    } catch (error) {
      // 23505 = PostgreSQL: this unique value already exists
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException('Email is already registered');
      }
      throw error;
    }

    // Never return the password hash
    return {
      id: user.id,
      displayName: user.displayName,
      email: user.email,
      roles: [customer.code],
    };
  }
    async login(dto: LoginDto) {
    const user = await this.users.findOne({
      where: { email: dto.email },
      select: { id: true, passwordHash: true, isActive: true },
      relations: { roles: true },
    });

    // One message for every failure, so attackers can't tell which part was wrong
    if (!user || !user.isActive || !(await compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload = { sub: user.id, roles: user.roles.map((r) => r.code) };
    return { accessToken: await this.jwt.signAsync(payload) };
  }
}