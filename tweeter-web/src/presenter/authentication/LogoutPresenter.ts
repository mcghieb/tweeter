import { AuthToken } from "tweeter-shared";
import { MessageView, Presenter } from "../Presenter";
import { UserService } from "../../model.service/UserService";

export interface LogoutView extends MessageView {
  clearUserInfo(): void;
  navigate(url: string): void;
}

export class LogoutPresenter extends Presenter<LogoutView> {
  private _userService = new UserService();

  public async logout(authToken: AuthToken): Promise<void> {
    this.doFailureReportingOperation(async () => {
      const loggingOutToastId = this.view.displayInfoMessage("Logging Out...", 0);
      await this._userService.logout(authToken)

      this.view.deleteMessage(loggingOutToastId);
      this.view.clearUserInfo();
      this.view.navigate("/login");
    }, 'log user out');
  }
}
