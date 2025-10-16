import { AuthToken, User } from "tweeter-shared";
import { FollowService } from "../../model.service/FollowService";
import { MessageView, Presenter } from "../Presenter";

export interface UserInfoView extends MessageView {
  setIsLoading(enable: boolean): void;
  setFollowerCount(count: number): void;
  setFolloweeCount(count: number): void;
  setIsFollower(isFollower: boolean): void;
}

export class UserInfoPresenter extends Presenter<UserInfoView> {
  private _followService = new FollowService();

  public async loadUserInfo(
    authToken: AuthToken,
    currentUser: User,
    displayedUser: User
  ): Promise<void> {
    this.doFailureReportingOperation(async () => {
      const isFollower =
        currentUser === displayedUser
          ? false
          : await this._followService.getIsFollowerStatus(
            authToken,
            currentUser,
            displayedUser
          );
      this.view.setIsFollower(isFollower);

      const [followeeCount, followerCount] = await Promise.all([
        this._followService.getFolloweeCount(authToken, displayedUser),
        this._followService.getFollowerCount(authToken, displayedUser),
      ]);

      this.view.setFolloweeCount(followeeCount);
      this.view.setFollowerCount(followerCount);
    }, 'load user info');
  }

  public followUser(
    authToken: AuthToken,
    userToFollow: User
  ): Promise<void> {
    let toastId = "";
    return this.doFailureReportingOperation(async () => {
      this.view.setIsLoading(true);
      toastId = this.view.displayInfoMessage(`Following ${userToFollow.name}...`, 0);

      await this._followService.follow(authToken, userToFollow);

      const followerCount = await this._followService.getFollowerCount(authToken, userToFollow);
      const followeeCount = await this._followService.getFolloweeCount(authToken, userToFollow);

      this.view.setIsFollower(true);
      this.view.setFollowerCount(followerCount);
      this.view.setFolloweeCount(followeeCount);
    }, 'follow user', () => {
      this.view.deleteMessage(toastId);
      this.view.setIsLoading(false);
    });
  }

  public async unfollowUser(
    authToken: AuthToken,
    userToUnfollow: User
  ): Promise<void> {
    let toastId = "";
    return this.doFailureReportingOperation(async () => {
      this.view.setIsLoading(true);
      toastId = this.view.displayInfoMessage(`Unfollowing ${userToUnfollow.name}...`, 0);

      await this._followService.unfollow(authToken, userToUnfollow);

      const followerCount = await this._followService.getFollowerCount(authToken, userToUnfollow);
      const followeeCount = await this._followService.getFolloweeCount(authToken, userToUnfollow);

      this.view.setIsFollower(false);
      this.view.setFollowerCount(followerCount);
      this.view.setFolloweeCount(followeeCount);
    }, 'unfollow user', () => {
      this.view.deleteMessage(toastId);
      this.view.setIsLoading(false);
    });
  }
}
