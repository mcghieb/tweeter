import { AuthToken, Status, User } from "tweeter-shared";
import { StatusService } from "../../model.service/StatusService";

export interface PostStatusView {
  showInfoMessage(message: string, duration: number): string;
  showErrorMessage(message: string): void;
  clearMessage(messageID: string): void;
  setIsLoading(enable: boolean): void;
  clearPostInput(): void;
}

export class PostStatusPresenter {
  private _statusService: StatusService;
  private _view: PostStatusView;
  private _post?: string;

  constructor(view: PostStatusView) {
    this._statusService = new StatusService();
    this._view = view;

    this.postStatus = this.postStatus.bind(this);
    this.clearPost = this.clearPost.bind(this);
  }

  public set post(value: string) {
    this._post = value;
  }

  public isPostDisabled(
    authToken: AuthToken | null,
    currentUser: User | null
  ): boolean {
    return !this._post?.trim() || !authToken || !currentUser;
  }

  public clearPost() {
    this._post = "";
    this._view.clearPostInput();
  }

  public async postStatus(
    authToken: AuthToken,
    currentUser: User
  ): Promise<void> {
    if (!this._post?.trim()) return;
    let postingStatusToastID: string;

    try {
      this._view.setIsLoading(true);
      postingStatusToastID = this._view.showInfoMessage("Posting status...", 0);

      const status = new Status(this._post, currentUser!, Date.now());
      await this._statusService.postStatus(authToken, status);

      this._view.showInfoMessage("Status Posted!", 200);
      this.clearPost();
    } catch (error) {
      this._view.showErrorMessage(`Failed to post status: ${error}`);
    } finally {
      this._view.setIsLoading(false);
      this._view.clearMessage(postingStatusToastID!);
    }
  }
}
