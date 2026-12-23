import { inject, injectable } from 'inversify';
import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto';
import type { LoginUserDto } from './dto/login-user.dto.js';

import type { UserService } from './user.service.interface.js';
import type { Config } from '../../config/config.interface.js';
import { Component } from '../../../types/component.enum.js';
import { UserEntity } from './user.entity.js';
import { UserModel } from './user.model.js';
import type { CreateUserDto } from './dto/create-user.dto.js';

function convertToUserEntity(document: InstanceType<typeof UserModel>): UserEntity {
  return new UserEntity({
    name: document.name,
    email: document.email,
    avatar: document.avatar,
    password: document.password,
    type: document.type
  });
}

@injectable()
export class DefaultUserService implements UserService {
  constructor(
    @inject(Component.Config)
    private readonly config: Config
  ) {}

  private hashPassword(password: string): string {
    const salt = randomBytes(16).toString('hex');

    const hash = scryptSync(
      password,
      `${this.config.getSalt()}:${salt}`,
      64
    ).toString('hex');

    return `${salt}:${hash}`;
  }

  private verifyPassword(password: string, storedPassword: string): boolean {
    const [salt, hash] = storedPassword.split(':');

    if (!salt || !hash) {
      return false;
    }

    const storedHash = Buffer.from(hash, 'hex');

    const passwordHash = scryptSync(
      password,
      `${this.config.getSalt()}:${salt}`,
      64
    );

    return storedHash.length === passwordHash.length
    && timingSafeEqual(
      new Uint8Array(storedHash),
      new Uint8Array(passwordHash)
    );
  }

  public async verifyUser(dto: LoginUserDto): Promise<UserEntity | null> {
    const user = await this.findByEmail(dto.email);

    if (user === null) {
      return null;
    }

    if (!this.verifyPassword(dto.password, user.password)) {
      return null;
    }

    return user;
  }

  public async create(dto: CreateUserDto): Promise<UserEntity> {
    const document = await UserModel.create({
      ...dto,
      password: this.hashPassword(dto.password)
    });

    return convertToUserEntity(document);
  }

  public async findByEmail(email: string): Promise<UserEntity | null> {
    const document = await UserModel.findOne({ email });

    if (document === null) {
      return null;
    }

    return convertToUserEntity(document);
  }

  public async findOrCreate(user: UserEntity): Promise<string> {
    const existedUser = await UserModel.findOne({
      email: user.email
    });

    if (existedUser !== null) {
      if (!existedUser.avatar && user.avatar) {
        await UserModel.updateOne(
          { _id: existedUser._id, avatar: existedUser.avatar ?? null },
          { avatar: user.avatar }
        );
      }

      return existedUser._id.toString();
    }

    const newUser = await UserModel.create({
      ...user,
      password: this.hashPassword(user.password)
    });

    return newUser._id.toString();
  }

  public async findById(id: string): Promise<UserEntity | null> {
    const document = await UserModel.findById(id);

    if (document === null) {
      return null;
    }

    return convertToUserEntity(document);
  }

  public async exists(id: string): Promise<boolean> {
    const user = await UserModel.exists({ _id: id });

    return user !== null;
  }

  public async updateAvatar(
    id: string,
    avatar: string
  ): Promise<void> {
    await UserModel.findByIdAndUpdate(id, {
      avatar
    });
  }
}
