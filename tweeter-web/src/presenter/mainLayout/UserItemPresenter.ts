import { AuthToken, User } from "tweeter-shared";
import { PagedItemPresenter } from "../PagedItemPresenter";
import { FollowService } from "../../model.service/FollowService";
import { UserService } from "../../model.service/UserService";

export abstract class UserItemPresenter extends PagedItemPresenter<User, FollowService> {
  private _userService = new UserService();

  protected serviceFactory(): FollowService {
    return new FollowService()
  }

  public async getUser(
    authToken: AuthToken,
    alias: string
  ): Promise<User | null> {
    return this._userService.getUser(authToken, alias);
  }

}
