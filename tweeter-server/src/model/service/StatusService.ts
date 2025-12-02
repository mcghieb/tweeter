import { Service } from "./Service";
import { StatusDto } from "tweeter-shared/dist/model/domain/dto/StatusDto";
import { IPostDao } from "../dao/interfaces/IPostDao";
import { IFeedsDao } from "../dao/interfaces/IFeedsDao";
import { IFollowDao } from "../dao/interfaces/IFollowDao";
import { IUserDao } from "../dao/interfaces/IUserDao";
import { DaoFactory } from "../dao/DaoFactory";

export class StatusService implements Service {
  private readonly _postDao: IPostDao;
  private readonly _feedsDao: IFeedsDao;
  private readonly _followDao: IFollowDao;
  private readonly _userDao: IUserDao;

  constructor() {
    const factory = DaoFactory.getInstance();
    this._feedsDao = factory.createFeedsDao();
    this._postDao = factory.createPostDao();
    this._followDao = factory.createFollowDao();
    this._userDao = factory.createUserDao();
  }

  public async loadMoreStoryItems(
    userAlias: string,
    pageSize: number,
    lastItem: StatusDto | null
  ): Promise<[StatusDto[], boolean]> {
    const posts = await this._feedsDao.getFeed(
      userAlias,
      pageSize,
      lastItem?.timestamp
    );

    const statusDtos = await Promise.all(
      posts.map(async (post) => {
        const user = await this._userDao.getUser(post.authorAlias);
        if (!user) {
          throw new Error(`[InternalServerError] User not found: ${post.authorAlias}`);
        }
        return {
          post: post.post,
          user: {
            firstName: user.firstName,
            lastName: user.lastName,
            alias: user.alias,
            imageUrl: user.imageUrl,
          },
          timestamp: post.timestamp,
          segments: [],
        } as StatusDto;
      })
    );

    return [statusDtos, posts.length === pageSize];
  }

  public async loadMoreFeedItems(
    userAlias: string,
    pageSize: number,
    lastItem: StatusDto | null
  ): Promise<[StatusDto[], boolean]> {
    const posts = await this._feedsDao.getFeed(
      userAlias,
      pageSize,
      lastItem?.timestamp
    );

    const statusDtos = await Promise.all(
      posts.map(async (post) => {
        const user = await this._userDao.getUser(post.authorAlias);
        if (!user) {
          throw new Error(`[InternalServerError] User not found: ${post.authorAlias}`);
        }
        return {
          post: post.post,
          user: {
            firstName: user.firstName,
            lastName: user.lastName,
            alias: user.alias,
            imageUrl: user.imageUrl,
          },
          timestamp: post.timestamp,
          segments: [],
        } as StatusDto;
      })
    );

    return [statusDtos, posts.length === pageSize];
  }

  public async postStatus(
    authorAlias: string,
    newStatus: StatusDto
  ): Promise<void> {
    await this._postDao.createPost(authorAlias, newStatus.post, newStatus.timestamp);

    const receiverAliases = await this._followDao.getAllFollowers(authorAlias);
    // add the author themselves to receive their own post (for story tab) 
    // TODO: FIGURE OUT IF THIS IS INCORRECT?
    receiverAliases.push(authorAlias);
    await this._feedsDao.addToFeed(receiverAliases, authorAlias, newStatus.post, newStatus.timestamp);
  };
}
