import { User, AuthToken } from "tweeter-shared";
import { UserService } from "../../model.service/UserService";

export interface LoginView {
  setLoading(isLoading: boolean): void;
  showErrorMessage(message: string): void;
  navigateTo(url: string): void;
  updateUserSession(
    user: User,
    authToken: AuthToken,
    rememberMe: boolean
  ): void;
  updateSubmitButtonState(isEnabled: boolean): void;
}

export class LoginPresenter {
  private _userService: UserService;
  private _view: LoginView;
  private _alias: string = "";
  private _password: string = "";
  private _rememberMe: boolean = false;
  private _originalUrl?: string;

  public constructor(view: LoginView) {
    this._userService = new UserService();
    this._view = view;
  }

  public updateCredentials(alias: string, password: string) {
    this._alias = alias;
    this._password = password;
    this._view.updateSubmitButtonState(!this.checkSubmitButtonStatus());
  }

  private checkSubmitButtonStatus(): boolean {
    return !this._alias || !this._password;
  }

  public handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Enter" && !this.checkSubmitButtonStatus()) {
      this.login()
    }
  }

  public setOriginalUrl(url?: string): void {
    this._originalUrl = url;
  }

  public updateRememberMe(value: boolean) {
    this._rememberMe = value
  }

  public async login(
    originalUrl?: string,
  ): Promise<void> {
    try {
      this._view.setLoading(true);

      // Call into the model
      const [user, authToken] = await this._userService.login(this._alias, this._password);

      // Tell the View to update app state
      this._view.updateUserSession(user, authToken, this._rememberMe);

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
