import { AuthToken, Status } from "tweeter-shared";
import { StatusService } from "../model.service/StatusService";

export class PostStatusPresenter {
  private _statusService: StatusService;

  constructor() {
    this._statusService = new StatusService();
  }

  public async postStatus(
    authToken: AuthToken,
    newStatus: Status
  ): Promise<void> {
    await this._statusService.postStatus(authToken, newStatus);
  }
}
