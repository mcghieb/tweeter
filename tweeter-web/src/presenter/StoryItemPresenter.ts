import { AuthToken } from "tweeter-shared";
import { StatusService } from "../model.service/StatusService";
import { PAGE_SIZE, StatusItemPresenter, StatusItemView } from "./StatusItemPresenter";

export class StoryItemPresenter extends StatusItemPresenter {
  private _service: StatusService;

  constructor(view: StatusItemView) {
    super(view)
    this._service = new StatusService();
  }

  public reset() {
    this.hasMoreItems = true;
    this.lastItem = null;
  }

  public async loadMoreItems(authToken: AuthToken, userAlias: string) {
    try {
      const [newItems, hasMore] = await this._service.loadMoreStoryItems(
        authToken!,
        userAlias,
        PAGE_SIZE,
        this.lastItem
      );

      this.hasMoreItems = hasMore;
      this.lastItem =
        newItems.length > 0 ? newItems[newItems.length - 1] : null;
      this.view.addItems(newItems);
    } catch (error) {
      this.view.displayErrorMessage(
        `Failed to load story items because of exception: ${error}`
      );
    }
  }
}
