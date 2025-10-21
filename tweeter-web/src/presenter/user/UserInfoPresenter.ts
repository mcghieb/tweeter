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
    await this.doFailureReportingOperation(async () => {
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

  private async performFollowAction(
    authToken: AuthToken,
    targetUser: User,
    action: "follow" | "unfollow",
  ): Promise<void> {
    const isFollowing = action === "follow";
    const actionText = isFollowing ? "Following" : "Unfollowing";

    let toastId = "";
    return await this.doFailureReportingOperation(async () => {
      this.view.setIsLoading(true);
      toastId = this.view.displayInfoMessage(`${actionText} ${targetUser.name}...`, 3000);

      if (isFollowing) {
        await this._followService.follow(authToken, targetUser);
      } else {
        await this._followService.unfollow(authToken, targetUser);
      }

      const [followerCount, followeeCount] = await Promise.all([
        this._followService.getFollowerCount(authToken, targetUser),
        this._followService.getFolloweeCount(authToken, targetUser),
      ]);

      this.view.setIsFollower(isFollowing);
      this.view.setFollowerCount(followerCount);
      this.view.setFolloweeCount(followeeCount);
    }, `${action} user`, () => {
      this.view.setIsLoading(false);
    });
  }

  public async followUser(authToken: AuthToken, targetUser: User) {
    await this.performFollowAction(authToken, targetUser, "follow")
  }

  public async unfollowUser(authToken: AuthToken, targetUser: User) {
    await this.performFollowAction(authToken, targetUser, "unfollow")
  }
}
