import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

const SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async signup(dto: SignupDto) {
    const existing = await this.usersService.findByMobileNumber(
      dto.mobileNumber,
    );
    if (existing) {
      throw new ConflictException(
        'A user with this mobile number already exists',
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);
    const user = await this.usersService.create(
      dto.name,
      dto.mobileNumber,
      passwordHash,
      dto.role,
    );

    return this.buildAuthResponse(user.id, user.mobileNumber, user.role, {
      id: user.id,
      name: user.name,
      mobileNumber: user.mobileNumber,
      role: user.role,
    });
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByMobileNumber(
      dto.mobileNumber,
    );
    if (!user) {
      throw new UnauthorizedException('Invalid mobile number or password');
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid mobile number or password');
    }

    return this.buildAuthResponse(user.id, user.mobileNumber, user.role, {
      id: user.id,
      name: user.name,
      mobileNumber: user.mobileNumber,
      role: user.role,
    });
  }

  private buildAuthResponse(
    sub: string,
    mobileNumber: string,
    role: string,
    user: Record<string, unknown>,
  ) {
    const accessToken = this.jwtService.sign({ sub, mobileNumber, role });
    return { accessToken, user };
  }
}
