import { PartialType } from '@nestjs/mapped-types';
import { CreateDoctorProfileDto } from './create-doctor-profile.dto';

// PartialType makes every field optional for PATCH semantics.
// Restricted fields (id, userId, createdAt) are never exposed here because
// they were never part of CreateDoctorProfileDto to begin with.
export class UpdateDoctorProfileDto extends PartialType(
  CreateDoctorProfileDto,
) {}
