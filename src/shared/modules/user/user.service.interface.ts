import type { UserEntity } from './user.entity.js';
import type { CreateUserDto } from './dto/create-user.dto.js';
import type { LoginUserDto } from './dto/login-user.dto.js';

export interface UserService {
  create(dto: CreateUserDto): Promise<UserEntity>;
  findByEmail(email: string): Promise<UserEntity | null>;
  findOrCreate(user: UserEntity): Promise<string>;
  findById(id: string): Promise<UserEntity | null>;
  verifyUser(dto: LoginUserDto): Promise<UserEntity | null>;
}
