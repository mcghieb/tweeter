import { User, AuthToken } from "tweeter-shared";
import { UserService } from "../model.service/UserService";

export interface LoginView {
  setLoading(isLoading: boolean): void;
  showErrorMessage(message: string): void;
  navigateTo(url: string): void;
  updateUserSession(
    user: User,
    authToken: AuthToken,
    rememberMe: boolean
  ): void;
}

export class LoginPresenter {
  private _userService: UserService;
  private _view: LoginView;

  public constructor(view: LoginView) {
    this._userService = new UserService();
    this._view = view;
  }

  public async login(
    alias: string,
    password: string,
    rememberMe: boolean,
    originalUrl?: string,
  ): Promise<void> {
    try {
      this._view.setLoading(true);

      // Call into the model
      const [user, authToken] = await this._userService.login(alias, password);

      // Tell the View to update app state
      this._view.updateUserSession(user, authToken, rememberMe);

      // Decide navigation
      const destination = originalUrl ?? `/feed/${user.alias}`;
      this._view.navigateTo(destination);
    } catch (error) {
      this._view.showErrorMessage(
        `Failed to log user in because of exception: ${error}`
      );
    } finally {
      this._view.setLoading(false);
    }
  }
}
