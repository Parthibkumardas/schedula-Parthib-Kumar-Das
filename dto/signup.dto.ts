import { IsEnum, IsString, MinLength } from 'class-validator';
import { Role } from '../enums/role.enum';

export class SignupDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @MinLength(10)
  mobileNumber: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsEnum(Role, { message: 'role must be either DOCTOR or PATIENT' })
  role: Role;
}
