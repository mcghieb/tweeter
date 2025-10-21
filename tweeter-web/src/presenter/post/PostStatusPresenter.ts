import { AuthToken, Status, User } from "tweeter-shared";
import { StatusService } from "../../model.service/StatusService";
import { MessageView, Presenter } from "../Presenter";

export interface PostStatusView extends MessageView {
  setIsLoading(enable: boolean): void; // TODO: possibly move setLoading to the base view...
  clearPostInput(): void;
}

export class PostStatusPresenter extends Presenter<PostStatusView> {
  private _statusService = new StatusService();
  private _post?: string;

  constructor(view: PostStatusView) {
    super(view)

    this.postStatus = this.postStatus.bind(this);
    this.clearPost = this.clearPost.bind(this);
  }

  public set post(value: string) {
    this._post = value;
  }

  public get statusService(): StatusService {
    return this._statusService;
  }

  public isPostDisabled(
    authToken: AuthToken | null,
    currentUser: User | null
  ): boolean {
    return !this._post?.trim() || !authToken || !currentUser;
  }

  public clearPost() {
    this._post = "";
    this.view.clearPostInput();
  }

  public async postStatus(
    authToken: AuthToken,
    currentUser: User
  ): Promise<void> {
    let postingStatusToastID: string;
    await this.doFailureReportingOperation(async () => {
      if (!this._post?.trim()) return;

      this.view.setIsLoading(true);
      postingStatusToastID = this.view.displayInfoMessage("Posting status...", 0);

      const status = new Status(this._post, currentUser!, Date.now());
      await this.statusService.postStatus(authToken, status);

      this.view.displayInfoMessage("Status Posted!", 200);
      this.clearPost();
    }, 'post status', () => {
      this.view.setIsLoading(false);
      this.view.deleteMessage(postingStatusToastID!);
    });
  }
}
