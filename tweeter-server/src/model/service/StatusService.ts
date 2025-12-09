import { Service } from "./Service";
import { StatusDto } from "tweeter-shared/dist/model/domain/dto/StatusDto";
import { IPostDao } from "../dao/interfaces/IPostDao";
import { IFeedsDao } from "../dao/interfaces/IFeedsDao";
import { IUserDao } from "../dao/interfaces/IUserDao";
import { DaoFactory } from "../dao/DaoFactory";
import { EventManager } from "../../events/EventManager";

export class StatusService implements Service {
  private readonly _postDao: IPostDao;
  private readonly _feedsDao: IFeedsDao;
  private readonly _userDao: IUserDao;
  private readonly _eventManager: EventManager = EventManager.getInstance();

  constructor() {
    const factory = DaoFactory.getInstance();
    this._feedsDao = factory.createFeedsDao();
    this._postDao = factory.createPostDao();
    this._userDao = factory.createUserDao();
  }

  public async loadMoreStoryItems(
    userAlias: string,
    pageSize: number,
    lastItem: StatusDto | null
  ): Promise<[StatusDto[], boolean]> {
    const posts = await this._postDao.getPosts(
      userAlias,
      pageSize,
      lastItem?.timestamp
    );

    const user = await this._userDao.getUser(userAlias);
    if (!user) {
      throw new Error(`[InternalServerError] User not found: ${userAlias}`);
    }

    const statusDtos: StatusDto[] = posts.map((post) => ({
      post: post.post,
      user: {
        firstName: user.firstName,
        lastName: user.lastName,
        alias: user.alias,
        imageUrl: user.imageUrl,
      },
      timestamp: post.timestamp,
      segments: [],
    }));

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

    await this._eventManager.sendCreatePostEvent({
      authorAlias: authorAlias,
      post: newStatus.post,
      timestamp: newStatus.timestamp
    })
  };
}
