import { AuthToken, User } from "tweeter-shared";
import { UserService } from "../../model.service/UserService";

// TODO: rename this to make sense...
export class AmbiguousPresenter {
  private _userService: UserService;

  public constructor() {
    this._userService = new UserService();
  }

  public async getUser(
    authToken: AuthToken,
    alias: string
  ): Promise<User | null> {
    return this._userService.getUser(authToken, alias);
  }
}
