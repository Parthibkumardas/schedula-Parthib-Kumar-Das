import { Role } from '../auth/enums/role.enum';

export interface User {
  id: string;
  name: string;
  mobileNumber: string;
  passwordHash: string;
  role: Role;
  createdAt: Date;
}
