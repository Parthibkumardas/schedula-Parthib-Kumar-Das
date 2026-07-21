import { IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsString()
  @MinLength(10)
  mobileNumber: string;

  @IsString()
  @MinLength(6)
  password: string;
}
