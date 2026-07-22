import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { User } from './user.interface';
import { Role } from '../auth/enums/role.enum';

/**
 * TEMPORARY in-memory store.
 * Replace with a TypeORM repository (Postgres `users` table, per the
 * ER diagram) once the database is wired in. Interface kept
 * intentionally close to what a real repository would expose, to make
 * that swap simple.
 */
@Injectable()
export class UsersService {
  private users: User[] = [];

  async create(
    name: string,
    mobileNumber: string,
    passwordHash: string,
    role: Role,
  ): Promise<User> {
    const user: User = {
      id: randomUUID(),
      name,
      mobileNumber,
      passwordHash,
      role,
      createdAt: new Date(),
    };
    this.users.push(user);
    return user;
  }

  async findByMobileNumber(mobileNumber: string): Promise<User | undefined> {
    return this.users.find((u) => u.mobileNumber === mobileNumber);
  }

  async findById(id: string): Promise<User | undefined> {
    return this.users.find((u) => u.id === id);
  }
}
