import { IsInt, IsObject, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreatePatientProfileDto {
  @IsString()
  @MinLength(2)
  fullName: string;

  @IsInt()
  @Min(0)
  age: number;

  @IsString()
  gender: string;

  @IsString()
  @MinLength(5)
  contactDetails: string;

  // Optional, e.g. { "bloodGroup": "O+", "allergies": ["penicillin"] }
  @IsObject()
  @IsOptional()
  healthInfo?: Record<string, unknown>;
}
