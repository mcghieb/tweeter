import { NavigateFunction } from "react-router-dom";
import { AuthToken, User } from "tweeter-shared";
import { UserService } from "../../model.service/UserService";

export interface UserNavView {
  navigate: NavigateFunction;
  displayErrorMessage: (message: string) => void;
  setDisplayedUser: (user: User) => void;
}

export class UserNavPresenter {
  private _view: UserNavView;
  private _service: UserService;

  constructor(view: UserNavView) {
    this._view = view;
    this._service = new UserService();
  }

  private extractAlias(value: string): string {
    const index = value.indexOf("@");
    return value.substring(index);
  }

  public async navigateToUser(
    authToken: AuthToken,
    currentDisplayedUser: User | null,
    featurePath: string,
    target: string
  ): Promise<void> {
    try {
      const alias = this.extractAlias(target);
      const toUser = await this._service.getUser(authToken!, alias);

      if (toUser) {
        if (!toUser.equals(currentDisplayedUser!)) {
          this._view.setDisplayedUser(toUser);
          this._view.navigate(`${featurePath}/${toUser.alias}`);
        }
      }
    } catch (error) {
      this._view.displayErrorMessage(
        `Failed to get user because of exception: ${error}`
      );
    }
  }
}
