import { AuthToken, Status, User } from "tweeter-shared";
import { StatusService } from "../model.service/StatusService";

export interface PostStatusView {
  showInfoMessage(message: string, duration: number): string;
  showErrorMessage(message: string): void;
  clearMessage(messageID: string): void;
  isLoading(enable: boolean): void;
  clearPostInput(): void;
}

export class PostStatusPresenter {
  private _statusService: StatusService;
  private _view: PostStatusView;

  constructor(view: PostStatusView) {
    this._statusService = new StatusService();
    this._view = view;
  }

  public async postStatus(
    authToken: AuthToken,
    currentUser: User,
    statusMsg: string
  ): Promise<void> {
    let postingStatusToastID: string;

    try {
      this._view.isLoading(true);
      postingStatusToastID = this._view.showInfoMessage("Posting status...", 0);

      const status = new Status(statusMsg, currentUser!, Date.now());
      await this._statusService.postStatus(authToken, status);

      this._view.showInfoMessage("Status Posted!", 200);
    } catch (error) {
      this._view.showErrorMessage(`Failed to post status: ${error}`);
    } finally {
      this._view.isLoading(false);
      this._view.clearMessage(postingStatusToastID!);
    }
  }
}
