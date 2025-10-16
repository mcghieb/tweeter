import { AuthToken } from "tweeter-shared";
import { MessageView } from "../Presenter";
import { AuthenticationPresenter } from "../AuthenticationPresenter";

export interface LogoutView extends MessageView {
  clearUserInfo(): void;
  navigate(url: string): void;
}

export class LogoutPresenter extends AuthenticationPresenter<LogoutView> {
  public async logout(authToken: AuthToken): Promise<void> {
    this.doFailureReportingOperation(async () => {
      const loggingOutToastId = this.view.displayInfoMessage("Logging Out...", 0);
      await this.userService.logout(authToken)

      this.view.deleteMessage(loggingOutToastId);
      this.view.clearUserInfo();
      this.view.navigate("/login");
    }, 'log user out');
  }
}
