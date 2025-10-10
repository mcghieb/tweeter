import { User, AuthToken } from "tweeter-shared";
import { UserService } from "../model.service/UserService";

export class RegisterPresenter {
  private _userService: UserService;

  public constructor() {
    this._userService = new UserService();
  }

  public async register(
    firstName: string,
    lastName: string,
    alias: string,
    password: string,
    userImageBytes: Uint8Array,
    imageFileExtension: string
  ): Promise<[User, AuthToken]> {
    return await this._userService.register(
      firstName,
      lastName,
      alias,
      password,
      userImageBytes,
      imageFileExtension
    );
  }
}
