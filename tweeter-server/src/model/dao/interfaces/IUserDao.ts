import { UserEntity } from "../entity/UserEntity";

export interface IUserDao {
  getUser(
    alias: string
  ): Promise<UserEntity | null>;

  createUser(
    alias: string,
    firstName: string,
    lastName: string,
    imageUrl: string,
    password_hash: string,
  ): Promise<void>;

  updateFollowerCount(
    alias: string,
    delta: number
  ): Promise<void>;

  updateFolloweeCount(
    alias: string,
    delta: number
  ): Promise<void>;
}
