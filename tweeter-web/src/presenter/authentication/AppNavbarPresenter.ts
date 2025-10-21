import { AuthToken } from "tweeter-shared";
import { MessageView, Presenter } from "../Presenter";
import { UserService } from "../../model.service/UserService";

export interface AppNavbarView extends MessageView {
  clearUserInfo(): void;
  navigate(url: string): void;
}

export class AppNavbarPresenter extends Presenter<AppNavbarView> {
  private _userService = new UserService();

  get userService(): UserService {
    return this._userService
  }

  public async logout(authToken: AuthToken): Promise<void> {
    await this.doFailureReportingOperation(async () => {
      const loggingOutToastId = this.view.displayInfoMessage("Logging Out...", 0);
      await this.userService.logout(authToken)

      this.view.deleteMessage(loggingOutToastId);
      this.view.clearUserInfo();
      this.view.navigate("/login");
    }, 'log user out');
  }
}
