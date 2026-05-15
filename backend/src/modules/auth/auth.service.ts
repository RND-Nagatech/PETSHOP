import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from '../../database/schemas/user.schema';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtPayload } from './jwt-payload.type';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const phone = dto.phone?.trim();
    const existingUser = await this.userModel.findOne({
      $or: [{ email }, ...(phone ? [{ phone }] : [])],
      status_delete: { $ne: true },
    });

    if (existingUser) {
      throw new ConflictException('Email atau nomor HP sudah terdaftar');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.userModel.create({
      fullName: dto.fullName.trim(),
      username: await this.generateUniqueUsername(dto.username ?? dto.fullName),
      email,
      phone,
      gender: dto.gender,
      passwordHash,
      roles: ['Customer'],
      isActive: true,
    });

    return {
      user: this.toSafeUser(user),
      ...(await this.issueTokens(user)),
    };
  }

  async login(dto: LoginDto) {
    const identifier = (dto.identifier ?? dto.email ?? '').trim().toLowerCase();
    const user = await this.userModel
      .findOne({
        $or: [{ email: identifier }, { phone: identifier }],
        status_delete: { $ne: true },
        isActive: true,
      })
      .select('+passwordHash +refreshTokenHash');
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      user: this.toSafeUser(user),
      ...(await this.issueTokens(user)),
    };
  }

  async refresh(dto: RefreshTokenDto) {
    const payload = this.jwtService.verify<JwtPayload>(dto.refreshToken, {
      secret: this.configService.getOrThrow<string>('jwt.refreshSecret'),
    });
    const user = await this.userModel
      .findById(payload.sub)
      .select('+refreshTokenHash');

    if (!user?.refreshTokenHash) {
      throw new UnauthorizedException('Session not found');
    }

    const isMatch = await bcrypt.compare(
      dto.refreshToken,
      user.refreshTokenHash,
    );
    if (!isMatch) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    return {
      user: this.toSafeUser(user),
      ...(await this.issueTokens(user)),
    };
  }

  async logout(userId: string) {
    await this.userModel.findByIdAndUpdate(userId, {
      $unset: { refreshTokenHash: 1 },
    });
    return { success: true };
  }

  private async generateUniqueUsername(source: string) {
    const base =
      source
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 24) || 'customer';
    let candidate = base;
    let suffix = 1;

    while (await this.userModel.exists({ username: candidate })) {
      suffix += 1;
      candidate = `${base}_${suffix}`;
    }

    return candidate;
  }

  private async issueTokens(user: UserDocument) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      roles: user.roles,
    };

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>('jwt.accessSecret'),
      expiresIn: this.configService.getOrThrow<string>(
        'jwt.accessExpiresIn',
      ) as any,
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>('jwt.refreshSecret'),
      expiresIn: this.configService.getOrThrow<string>(
        'jwt.refreshExpiresIn',
      ) as any,
    });

    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await this.userModel.findByIdAndUpdate(user.id, { refreshTokenHash });

    return {
      accessToken,
      refreshToken,
      expiresIn: {
        access: this.configService.getOrThrow<string>('jwt.accessExpiresIn'),
        refresh: this.configService.getOrThrow<string>('jwt.refreshExpiresIn'),
      },
    };
  }

  private toSafeUser(user: UserDocument) {
    return {
      id: user.id,
      fullName: user.fullName,
      name: user.fullName,
      username: user.username,
      email: user.email,
      phone: user.phone,
      gender: user.gender,
      role: user.roles?.[0] ?? 'Customer',
      roles: user.roles,
      permissions: user.permissions ?? {},
      createdAt: (user as UserDocument & { createdAt?: Date }).createdAt,
    };
  }
}
