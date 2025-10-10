import { User, AuthToken } from "tweeter-shared";
import { UserService } from "../model.service/UserService";

export interface RegisterView {
  setIsLoading(enable: boolean): void;
  displayErrorMessage(message: string): void;
  navigateToFeed(userAlias: string): void;
  updateUserInfo(user: User, authToken: AuthToken, rememberMe: boolean): void;
}

export class RegisterPresenter {
  private _userService: UserService;
  private _view: RegisterView;

  public constructor(view: RegisterView) {
    this._userService = new UserService();
    this._view = view;
  }

  public async register(
    firstName: string,
    lastName: string,
    alias: string,
    password: string,
    userImageBytes: Uint8Array,
    imageFileExtension: string,
    rememberMe: boolean
  ): Promise<void> {
    try {
      this._view.setIsLoading(true);

      const [user, authToken] = await this._userService.register(
        firstName,
        lastName,
        alias,
        password,
        userImageBytes,
        imageFileExtension
      );

      this._view.updateUserInfo(user, authToken, rememberMe);
      this._view.navigateToFeed(user.alias);
    } catch (error) {
      this._view.displayErrorMessage(
        `Failed to register user because of exception: ${error}`
      );
    } finally {
      this._view.setIsLoading(false);
    }
  }
}
