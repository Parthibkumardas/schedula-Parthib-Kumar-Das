import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateDoctorProfileDto {
  @IsString()
  @MinLength(2)
  fullName: string;

  @IsString()
  @MinLength(2)
  specialization: string;

  @IsNumber()
  @Min(0)
  experienceYears: number;

  @IsString()
  @MinLength(2)
  qualification: string;

  @IsNumber()
  @Min(0)
  consultationFee: number;

  // e.g. [{ "day": "Monday", "startTime": "10:00", "endTime": "13:00" }]
  @IsArray()
  @IsOptional()
  availability?: Record<string, unknown>[];

  @IsString()
  @IsOptional()
  profileDetails?: string;
}
