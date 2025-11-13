import { AuthToken, User, PagedItemRequest, UserDto, IsFollowerRequest, CountRequest, FollowActionRequest } from "tweeter-shared";
import { Service } from "./Service";

export class FollowService extends Service {

  public async loadMoreFollowers(
    authToken: AuthToken,
    userAlias: string,
    pageSize: number,
    lastItem: User | null
  ): Promise<[User[], boolean]> {
    return await this.facade.loadMoreFollowers(
      this.makePaginatedItemRequest(authToken, userAlias, pageSize, lastItem)
    )
  }

  public async loadMoreFollowees(
    authToken: AuthToken,
    userAlias: string,
    pageSize: number,
    lastItem: User | null
  ): Promise<[User[], boolean]> {
    return await this.facade.loadMoreFollowees(
      this.makePaginatedItemRequest(authToken, userAlias, pageSize, lastItem)
    )
  }

  private makePaginatedItemRequest(
    authToken: AuthToken,
    userAlias: string,
    pageSize: number,
    lastItem: User | null
  ): PagedItemRequest<UserDto> {
    const req: PagedItemRequest<UserDto> = {
      token: "DUMMYAUTHTOKEN", // TODO: make string
      userAlias: userAlias,
      pageSize: pageSize,
      lastItem: lastItem == null ? null : lastItem.dto,
    }
    return req
  }

  public async getIsFollowerStatus(
    authToken: AuthToken,
    user: User,
    selectedUser: User
  ): Promise<boolean> {
    const req: IsFollowerRequest = {
      token: "DUMMYAUTHTOKEN",
      user: user.dto,
      selectedUser: selectedUser.dto
    }
    return await this.facade.getIsFollowerStatus(req)
  };

  public async getFolloweeCount(
    authToken: AuthToken,
    user: User
  ): Promise<number> {
    return await this.facade.getFolloweeCount(this.makeCountRequest(
      authToken,
      user
    ))
  };

  public async getFollowerCount(
    authToken: AuthToken,
    user: User
  ): Promise<number> {
    return await this.facade.getFollowerCount(this.makeCountRequest(
      authToken,
      user
    ))
  };

  private makeCountRequest(authToken: AuthToken, user: User): CountRequest {
    const req: CountRequest = {
      token: "DUMMYAUTHTOKEN",
      user: user.dto
    }

    return req
  }

  public async unfollow(
    authToken: AuthToken,
    userToUnfollow: User
  ) {
    return await this.facade.unfollow(this.makeFollowActionRequest(authToken, userToUnfollow));
  }

  public async follow(
    authToken: AuthToken,
    userToFollow: User
  ) {
    return await this.facade.follow(this.makeFollowActionRequest(authToken, userToFollow));
  }

  private makeFollowActionRequest(authToken: AuthToken, targetUser: User): FollowActionRequest {
    const req: FollowActionRequest = {
      token: "DUMMYAUTHTOKEN",
      targetUser: targetUser.dto
    };

    return req;
  }
}
