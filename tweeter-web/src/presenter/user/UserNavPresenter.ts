import { NavigateFunction } from "react-router-dom";
import { AuthToken, User } from "tweeter-shared";
import { UserService } from "../../model.service/UserService";
import { Presenter, View } from "../Presenter";

export interface UserNavView extends View {
  navigate: NavigateFunction;
  setDisplayedUser: (user: User) => void;
}

export class UserNavPresenter extends Presenter<UserNavView> {
  private _service = new UserService;

  constructor(view: UserNavView) {
    super(view)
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
    await this.doFailureReportingOperation(async () => {
      const alias = this.extractAlias(target);
      const toUser = await this._service.getUser(authToken!, alias);

      if (toUser) {
        if (!toUser.equals(currentDisplayedUser!)) {
          this.view.setDisplayedUser(toUser);
          this.view.navigate(`${featurePath}/${toUser.alias}`);
        }
      }
    }, 'get user');
  }
}
