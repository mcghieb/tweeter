import { AuthToken } from "tweeter-shared";
import { UserService } from "../../model.service/UserService";

export interface LogoutView {
  showErrorMessage(message: string): void
  showInfoMessage(message: string, duration: number): string
  clearUserInfo(): void
  navigate(url: string): void
  clearMessage(messageID: string): void
}
export class LogoutPresenter {
  private _userService: UserService;
  private _view: LogoutView

  public constructor(view: LogoutView) {
    this._userService = new UserService();
    this._view = view
  }

  public async logout (authToken: AuthToken): Promise<void> {
    const loggingOutToastId = this._view.showInfoMessage("Logging Out...", 0);

    try {
      await this._userService.logout(authToken)

      this._view.clearMessage(loggingOutToastId);
      this._view.clearUserInfo();
      this._view.navigate("/login");
    } catch (error) {
      this._view.showErrorMessage(
        `Failed to log user out because of exception: ${error}`
      );
    }
  };
}
