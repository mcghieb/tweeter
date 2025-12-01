import { UserDto } from "tweeter-shared";
import { Service } from "./Service";
import { IAuthDao } from "../dao/interfaces/IAuthDao";
import { IFollowDao } from "../dao/interfaces/IFollowDao";
import { DaoFactory } from "../dao/DaoFactory";
import { IUserDao } from "../dao/interfaces/IUserDao";
import { UserEntity } from "../dao/entity/UserEntity";

export class FollowService implements Service {
  private readonly _authDao: IAuthDao;
  private readonly _followDao: IFollowDao;
  private readonly _userDao: IUserDao;

  constructor() {
    const factory = DaoFactory.getInstance();
    this._authDao = factory.createAuthDao();
    this._followDao = factory.createFollowDao();
    this._userDao = factory.createUserDao();
  }

  public async loadMoreFollowers(
    userAlias: string,
    pageSize: number,
    lastItem: UserDto | null
  ): Promise<[UserDto[], boolean]> {
    const [userAliases, hasMore] = await this._followDao.getFollowers(userAlias, pageSize, lastItem?.alias ?? null)
    const userDtos = await this.aliasesToDtos(userAliases);

    return [userDtos, hasMore]
  }

  public async loadMoreFollowees(
    userAlias: string,
    pageSize: number,
    lastItem: UserDto | null
  ): Promise<[UserDto[], boolean]> {
    const [userAliases, hasMore] = await this._followDao.getFollowees(userAlias, pageSize, lastItem?.alias ?? null)
    const userDtos = await this.aliasesToDtos(userAliases);

    return [userDtos, hasMore]
  }

  private async aliasesToDtos(aliases: string[]): Promise<UserDto[]> {
    const userDtoPromises = aliases.map(async (alias): Promise<UserDto | null> => {
      const entity = await this._userDao.getUser(alias)
      if (!entity) {
        return null
      }

      return {
        firstName: entity.firstName,
        lastName: entity.lastName,
        alias: alias,
        imageUrl: entity.imageUrl
      }
    });

    const userDtos = (await Promise.all(userDtoPromises)).filter((item) => item !== null);
    return userDtos
  }

  public async getIsFollowerStatus(
    user: UserDto,
    selectedUser: UserDto
  ): Promise<boolean> {
    // return true if record, false if not
    return await this._followDao.checkFollower(user.alias, selectedUser.alias);
  };

  public async getFolloweeCount(
    user: UserDto
  ): Promise<number> {
    const userEntity = await this.getUserOrThrow(user.alias);
    return userEntity.followeeCount
  };

  public async getFollowerCount(
    user: UserDto
  ): Promise<number> {
    // get userEntity from userDao
    const userEntity = await this.getUserOrThrow(user.alias);
    return userEntity.followerCount;
  };

  private async getUserOrThrow(alias: string): Promise<UserEntity> {
    const userEntity = await this._userDao.getUser(alias);
    if (!userEntity) {
      throw new Error("[InternalServerError] User doesn't exist.")
    }

    return userEntity
  }

  public async unfollow(
    currentUserAlias: string,
    targetUser: UserDto
  ): Promise<void> {
    // decrement targetUser follower count (userDao)
    await this._userDao.updateFollowerCount(targetUser.alias, -1);

    // decrement currentUser followee count (userDao)
    await this._userDao.updateFolloweeCount(currentUserAlias, -1);

    // remove FollowEntity from table (followerAlias, followeeAlias)
    await this._followDao.removeFollow(currentUserAlias, targetUser.alias);
  }

  public async follow(
    currentUserAlias: string,
    targetUser: UserDto
  ) {
    // increment targetUser follower count
    await this._userDao.updateFollowerCount(targetUser.alias, 1);

    // increment currentUser followee count
    await this._userDao.updateFolloweeCount(currentUserAlias, 1);

    // add FollowEntity to table (followerAlias, followeeAlias)
    await this._followDao.addFollow(currentUserAlias, targetUser.alias);
  }
}
