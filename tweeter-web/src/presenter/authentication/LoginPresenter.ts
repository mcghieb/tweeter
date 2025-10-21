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

  private checkSubmitButtonStatus(): boolean {
    return !this.alias || !this.password;
  }

  public handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Enter" && !this.checkSubmitButtonStatus()) {
      this.login()
    }
  }

  public updateRememberMe(value: boolean) {
    this.rememberMe = value
  }

  public async login(
    originalUrl?: string,
  ): Promise<void> {
    await this.doAuthenticationFailureReporting(
      async () => this.userService.login(this.alias, this.password),
      'log user in',
      originalUrl,
    );
  }
}

