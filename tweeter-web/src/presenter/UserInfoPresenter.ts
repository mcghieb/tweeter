import { AuthToken, User } from "tweeter-shared";
import { FollowService } from "../model.service/FollowService";

export class UserInfoPresenter {
  private _followService: FollowService;

  constructor() {
    this._followService = new FollowService();
  }

  public async getIsFollowerStatus(
    authToken: AuthToken,
    user: User,
    selectedUser: User
  ): Promise<boolean> {
    return this._followService.getIsFollowerStatus(
      authToken,
      user,
      selectedUser
    );
  }

  public async getFolloweeCount(
    authToken: AuthToken,
    user: User
  ): Promise<number> {
    return this._followService.getFolloweeCount(authToken, user);
  }

  public async getFollowerCount(
    authToken: AuthToken,
    user: User
  ): Promise<number> {
    return this._followService.getFollowerCount(authToken, user);
  }

  public async unfollow(authToken: AuthToken, userToUnfollow: User) {
    await this._followService.unfollow(authToken, userToUnfollow)
  }

  public async follow(
    authToken: AuthToken,
    userToFollow: User
  ) {
    await this._followService.follow(authToken, userToFollow)
  }
}
