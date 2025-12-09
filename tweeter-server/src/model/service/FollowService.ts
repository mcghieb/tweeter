import { UserDto } from "tweeter-shared";
import { Service } from "./Service";
import { IAuthDao } from "../dao/interfaces/IAuthDao";
import { IFollowDao } from "../dao/interfaces/IFollowDao";
import { IPostDao } from "../dao/interfaces/IPostDao";
import { IFeedsDao } from "../dao/interfaces/IFeedsDao";
import { DaoFactory } from "../dao/DaoFactory";
import { IUserDao } from "../dao/interfaces/IUserDao";
import { UserEntity } from "../dao/entity/UserEntity";

export class FollowService implements Service {
  private readonly _authDao: IAuthDao;
  private readonly _followDao: IFollowDao;
  private readonly _userDao: IUserDao;
  private readonly _postDao: IPostDao;
  private readonly _feedsDao: IFeedsDao;

  constructor() {
    const factory = DaoFactory.getInstance();
    this._authDao = factory.createAuthDao();
    this._followDao = factory.createFollowDao();
    this._userDao = factory.createUserDao();
    this._postDao = factory.createPostDao();
    this._feedsDao = factory.createFeedsDao();
  }

  // TODO: fix references
  public async loadMoreFollowers(
    userAlias: string,
    pageSize: number,
    lastAlias: string | null
  ): Promise<[UserDto[], boolean]> {
    const [userAliases, hasMore] = await this._followDao.getFollowers(userAlias, pageSize, lastAlias ?? null)
    const userDtos = await this.aliasesToDtos(userAliases);

    return [userDtos, hasMore]
  }

  public async getFollowerAliases(
    userAlias: string,
    pageSize: number,
    lastAlias: string | null
  ): Promise<[string[], boolean]> {
    return await this._followDao.getFollowers(userAlias, pageSize, lastAlias ?? null);
  }

  // TODO: fix references
  public async loadMoreFollowees(
    userAlias: string,
    pageSize: number,
    lastAlias: string | null
  ): Promise<[UserDto[], boolean]> {
    const [userAliases, hasMore] = await this._followDao.getFollowees(userAlias, pageSize, lastAlias ?? null)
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
    targetUserAlias: string
  ): Promise<void> {
    // decrement targetUser follower count (userDao)
    await this._userDao.updateFollowerCount(targetUserAlias, -1);

    // decrement currentUser followee count (userDao)
    await this._userDao.updateFolloweeCount(currentUserAlias, -1);

    // remove FollowEntity from table (followerAlias, followeeAlias)
    await this._followDao.removeFollow(currentUserAlias, targetUserAlias);
  }

  public async follow(
    currentUserAlias: string,
    targetUserAlias: string
  ) {
    // increment targetUser follower count
    await this._userDao.updateFollowerCount(targetUserAlias, 1);

    // increment currentUser followee count
    await this._userDao.updateFolloweeCount(currentUserAlias, 1);

    // add FollowEntity to table (followerAlias, followeeAlias)
    await this._followDao.addFollow(currentUserAlias, targetUserAlias);

    // backfill currentUser's feed with targetUser's existing posts
    const posts = await this._postDao.getPosts(targetUserAlias, 100, undefined);
    await this._feedsDao.batchAddToFeed(currentUserAlias, posts);
  }
}
