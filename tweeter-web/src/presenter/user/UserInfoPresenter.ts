import { AuthToken, User } from "tweeter-shared";
import { FollowService } from "../../model.service/FollowService";

export interface UserInfoView {
  setIsLoading(enable: boolean): void;
  setFollowerCount(count: number): void;
  setFolloweeCount(count: number): void;
  setIsFollower(isFollower: boolean): void;
  displayInfoMessage(message: string, duration: number): string;
  displayErrorMessage(message: string): void;
  deleteMessage(id: string): void;
}

export class UserInfoPresenter {
  private _followService: FollowService;
  private _view: UserInfoView;

  constructor(view: UserInfoView) {
    this._followService = new FollowService();
    this._view = view
  }

  public async loadUserInfo(
    authToken: AuthToken,
    currentUser: User,
    displayedUser: User
  ): Promise<void> {
    try {
      const isFollower =
        currentUser === displayedUser
          ? false
          : await this._followService.getIsFollowerStatus(
              authToken,
              currentUser,
              displayedUser
            );
      this._view.setIsFollower(isFollower);

      const [followeeCount, followerCount] = await Promise.all([
        this._followService.getFolloweeCount(authToken, displayedUser),
        this._followService.getFollowerCount(authToken, displayedUser),
      ]);

      this._view.setFolloweeCount(followeeCount);
      this._view.setFollowerCount(followerCount);
    } catch (error) {
      this._view.displayErrorMessage(
        `Failed to load user info: ${error}`
      );
    }
  }

  public async followUser(
    authToken: AuthToken,
    userToFollow: User
  ): Promise<void> {
    let toastId = "";
    try {
      this._view.setIsLoading(true);
      toastId = this._view.displayInfoMessage(`Following ${userToFollow.name}...`, 0);

      await this._followService.follow(authToken, userToFollow);

      const followerCount = await this._followService.getFollowerCount(authToken, userToFollow);
      const followeeCount = await this._followService.getFolloweeCount(authToken, userToFollow);

      this._view.setIsFollower(true);
      this._view.setFollowerCount(followerCount);
      this._view.setFolloweeCount(followeeCount);
    } catch (error) {
      this._view.displayErrorMessage(`Failed to follow user: ${error}`);
    } finally {
      this._view.deleteMessage(toastId);
      this._view.setIsLoading(false);
    }
  }

  public async unfollowUser(
    authToken: AuthToken,
    userToUnfollow: User
  ): Promise<void> {
    let toastId = "";
    try {
      this._view.setIsLoading(true);
      toastId = this._view.displayInfoMessage(`Unfollowing ${userToUnfollow.name}...`, 0);

      await this._followService.unfollow(authToken, userToUnfollow);

      const followerCount = await this._followService.getFollowerCount(authToken, userToUnfollow);
      const followeeCount = await this._followService.getFolloweeCount(authToken, userToUnfollow);

      this._view.setIsFollower(false);
      this._view.setFollowerCount(followerCount);
      this._view.setFolloweeCount(followeeCount);
    } catch (error) {
      this._view.displayErrorMessage(`Failed to unfollow user: ${error}`);
    } finally {
      this._view.deleteMessage(toastId);
      this._view.setIsLoading(false);
    }
  }
}
