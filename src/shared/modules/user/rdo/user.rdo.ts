import { Expose, Transform } from 'class-transformer';
import type { UserType } from '../../../../types/user.type.js';

export class UserRdo {
  @Expose()
  public name!: string;

  @Expose()
  public email!: string;

  @Expose()
  @Transform(({ value }) => value || '/static/default-avatar.svg', {
    toClassOnly: true
  })
  public avatar!: string;

  @Expose()
  public type!: UserType;
}
