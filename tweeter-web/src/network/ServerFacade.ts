import { AuthenticatedRequest, AuthToken, CountRequest, CountResponse, FollowActionRequest, GetUserRequest, IsFollowerRequest, IsFollowerResponse, LoginRequest, LoginResponse, PagedItemRequest, PagedItemResponse, PostStatusRequest, RegisterRequest, Status, StatusDto, TweeterRequest, TweeterResponse, User, UserDto, UserResponse } from "tweeter-shared";
import { ClientCommunicator } from "./ClientCommunicator";

export class ServerFacade {
  private SERVER_URL = "https://o3ti6709m8.execute-api.us-east-2.amazonaws.com/prod" // TODO: make this an actually good pattern
  private clientCommunicator = new ClientCommunicator(this.SERVER_URL)

  private handleResponse<T extends TweeterResponse>(response: T): T {
    if (response.success) {
      return response;
    } else {
      console.error(response);
      throw new Error(response.message ?? undefined);
    }
  }

  public async loadMoreFollowers(request: PagedItemRequest<UserDto>): Promise<[User[], boolean]> {
    return await this.loadPaginatedItems(
      request,
      "/follow/followers",
      (dto) => User.fromDto(dto) as User
    );
  }

  public async loadMoreFollowees(request: PagedItemRequest<UserDto>): Promise<[User[], boolean]> {
    return await this.loadPaginatedItems(
      request,
      "/follow/followees",
      (dto) => User.fromDto(dto) as User
    );
  }

  public async getIsFollowerStatus(request: IsFollowerRequest): Promise<boolean> {
    const response = this.handleResponse(
      await this.clientCommunicator.doPost<
        IsFollowerRequest,
        IsFollowerResponse
      >(request, "/follow/follower/status")
    );
    return response.isFollower;
  }

  public async getFolloweeCount(request: CountRequest): Promise<number> {
    return await this.getCount(request, "followee")
  }

  public async getFollowerCount(request: CountRequest): Promise<number> {
    return await this.getCount(request, "follower")
  }

  private async getCount(request: CountRequest, type: string): Promise<number> {
    const response = this.handleResponse(
      await this.clientCommunicator.doPost<
        CountRequest,
        CountResponse
      >(request, `/follow/${type}/count`)
    );
    return response.count;
  }

  public async follow(request: FollowActionRequest): Promise<void> {
    return await this.followAction(request, "add");
  }

  public async unfollow(request: FollowActionRequest): Promise<void> {
    return await this.followAction(request, "remove");
  }

  private async followAction(request: FollowActionRequest, type: string): Promise<void> {
    this.handleResponse(
      await this.clientCommunicator.doPost<
        FollowActionRequest,
        TweeterResponse
      >(request, `/follow/follower/${type}`)
    );
  }

  public async loadMoreStoryItems(request: PagedItemRequest<StatusDto>): Promise<[Status[], boolean]> {
    return await this.loadPaginatedItems(
      request,
      "/status/stories",
      (dto) => Status.fromDto(dto) as Status
    );
  }

  public async loadMoreFeedItems(request: PagedItemRequest<StatusDto>): Promise<[Status[], boolean]> {
    return await this.loadPaginatedItems(
      request,
      "/status/feed",
      (dto) => Status.fromDto(dto) as Status
    );
  }

  private async loadPaginatedItems<TDto, TDomain>(
    request: PagedItemRequest<TDto>,
    path: string,
    mapper: (dto: TDto) => TDomain
  ): Promise<[TDomain[], boolean]> {
    const response = this.handleResponse(
      await this.clientCommunicator.doPost<
        PagedItemRequest<TDto>,
        PagedItemResponse<TDto>
      >(request, path)
    );

    const items: TDomain[] | null =
      response.items
        ? response.items.map(mapper)
        : null;

    if (items == null) {
      throw new Error(`No items found`);
    }
    return [items, response.hasMore];
  }

  public async postStatus(request: PostStatusRequest): Promise<void> {
    this.handleResponse(
      await this.clientCommunicator.doPost<
        PostStatusRequest,
        TweeterResponse
      >(request, "/status/post")
    )
  }

  public async getUser(request: GetUserRequest): Promise<User | null> {
    const response = this.handleResponse(
      await this.clientCommunicator.doPost<
        GetUserRequest,
        UserResponse
      >(request, "/user/get")
    );
    return response.user ? User.fromDto(response.user) : null;
  }

  public async login(request: LoginRequest): Promise<[User, AuthToken]> {
    const response = this.handleResponse(
      await this.clientCommunicator.doPost<
        LoginRequest,
        LoginResponse
      >(request, "/user/login")
    )

    if (!response.user) {
      throw new Error("User Not Found")
    }

    const user = User.fromDto(response.user)
    const authToken = AuthToken.fromDto(response.authToken)

    if (!user) {
      throw new Error("Failed to deserialize user")
    }

    if (!authToken) {
      throw new Error("Failed to deserialize authToken")
    }

    return [user, authToken]
  }

  public async register(request: RegisterRequest): Promise<[User, AuthToken]> {
    const response = this.handleResponse(
      await this.clientCommunicator.doPost<
        RegisterRequest,
        LoginResponse
      >(request, "/user/create")
    )

    if (!response.user) {
      throw new Error("Registration failed")
    }

    const user = User.fromDto(response.user)
    const authToken = AuthToken.fromDto(response.authToken)

    if (!user) {
      throw new Error("Failed to deserialize user")
    }

    if (!authToken) {
      throw new Error("Failed to deserialize authToken")
    }

    return [user, authToken]
  }

  public async logout(request: AuthenticatedRequest): Promise<void> {
    this.handleResponse(
      await this.clientCommunicator.doPost<
        AuthenticatedRequest,
        TweeterResponse
      >(request, "/user/logout")
    )
  }

}
