import { PartialType } from '@nestjs/mapped-types';
import { CreatePatientProfileDto } from './create-patient-profile.dto';

// PartialType makes every field optional for PATCH semantics.
// Restricted fields (id, userId, createdAt) are never exposed here because
// they were never part of CreatePatientProfileDto to begin with.
export class UpdatePatientProfileDto extends PartialType(
  CreatePatientProfileDto,
) {}
