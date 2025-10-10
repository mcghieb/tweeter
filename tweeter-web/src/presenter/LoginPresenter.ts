import { User, AuthToken } from "tweeter-shared";
import { UserService } from "../model.service/UserService";

export class LoginPresenter {
  private _userService: UserService;

  public constructor() {
    this._userService = new UserService();
  }

  public async login (
    alias: string,
    password: string
  ): Promise<[User, AuthToken]> {
      return await this._userService.login(alias, password);
  };
}
