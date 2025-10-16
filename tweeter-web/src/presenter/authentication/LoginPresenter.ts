import { AuthenticationPresenter, AuthenticationView } from "../AuthenticationPresenter";

export interface LoginView extends AuthenticationView {
  updateSubmitButtonState(isEnabled: boolean): void;
}

export class LoginPresenter extends AuthenticationPresenter<LoginView> {
  public updateCredentials(alias: string, password: string) {
    this.alias = alias;
    this.password = password;
    this.view.updateSubmitButtonState(!this.checkSubmitButtonStatus());
  }

  // TODO: possibly refactor component to match the RegisterPresenter more...
  // abstract this in the AuthenticationPresenter
  private checkSubmitButtonStatus(): boolean {
    return !this.alias || !this.password;
  }

  public handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Enter" && !this.checkSubmitButtonStatus()) {
      this.login()
    }
  }

  public updateRememberMe(value: boolean) {
    this.rememberMe = value;
  }

  public async login(
    originalUrl?: string,
  ): Promise<void> {
    this.doFailureReportingOperation(async () => {
      this.view.setLoading(true);

      // Call into the model
      const [user, authToken] = await this.userService.login(this.alias, this.password);

      // Tell the View to update app state
      this.view.updateUserSession(user, authToken, this.rememberMe);

      // Decide navigation
      const destination = originalUrl ?? `/feed/${user.alias}`;
      this.view.navigateTo(destination);
    }, 'log user in', () => {
      this.view.setLoading(false);
    });
  }
}

