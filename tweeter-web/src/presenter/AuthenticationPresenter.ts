import { User, AuthToken } from "tweeter-shared";
import { UserService } from "../model.service/UserService";
import { Presenter, View } from "./Presenter";

export interface AuthenticationView extends View {
  setLoading(isLoading: boolean): void;
  navigateTo(slug: string): void;
  updateUserSession(user: User, authToken: AuthToken, rememberMe: boolean): void;
}

export class AuthenticationPresenter<V extends AuthenticationView> extends Presenter<V> {
  private _userService = new UserService();
  private _alias: string = "";
  private _password: string = "";
  private _rememberMe: boolean = false;

  public constructor(view: V) {
    super(view)
  }

  public set alias(value: string) {
    this._alias = value;
  }

  public set password(value: string) {
    this._password = value;
  }

  public set rememberMe(value: boolean) {
    this._rememberMe = value;
  }

  public get alias(): string {
    return this._alias;
  }

  public get password(): string {
    return this._password;
  }

  public get rememberMe(): boolean {
    return this._rememberMe;
  }

  protected get userService(): UserService {
    return this._userService;
  }

  protected async doAuthenticationFailureReporting(
    authenticationMethod: () => Promise<[User, AuthToken]>,
    operationDescription: string,
    originalUrl?: string | undefined,
  ) {
    await this.doFailureReportingOperation(async () => {
      this.view.setLoading(true);

      const [user, authToken] = await authenticationMethod();

      this.view.updateUserSession(user, authToken, this.rememberMe);
      this.view.navigateTo(originalUrl ?? `/feed/${user.alias}`);
    }, operationDescription);
  }
}
