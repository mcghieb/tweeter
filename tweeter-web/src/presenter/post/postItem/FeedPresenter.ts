import { AuthToken, Status } from "tweeter-shared";
import { StatusItemPresenter } from "../../mainLayout/StatusItemPresenter";
import { PAGE_SIZE } from "../../PagedItemPresenter";

export class FeedPresenter extends StatusItemPresenter {
  protected getItemDescription(): string {
    return 'load feed';
  }

  protected getMoreItems(authToken: AuthToken, userAlias: string): Promise<[Status[], boolean]> {
    return this.service.loadMoreFeedItems(authToken, userAlias, PAGE_SIZE, this.lastItem);
  }
}
