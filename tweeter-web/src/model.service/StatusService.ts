import { AuthToken, Status, PagedItemRequest, StatusDto, PostStatusRequest } from "tweeter-shared";
import { Service } from "./Service";

export class StatusService extends Service {

  public async loadMoreStoryItems(
    authToken: AuthToken,
    userAlias: string,
    pageSize: number,
    lastItem: Status | null
  ): Promise<[Status[], boolean]> {
    return await this.facade.loadMoreStoryItems(this.makePagedItemRequest(
      authToken,
      userAlias,
      pageSize,
      lastItem
    ))
  }

  public async loadMoreFeedItems(
    authToken: AuthToken,
    userAlias: string,
    pageSize: number,
    lastItem: Status | null
  ): Promise<[Status[], boolean]> {
    return await this.facade.loadMoreFeedItems(this.makePagedItemRequest(
      authToken,
      userAlias,
      pageSize,
      lastItem
    ))
  }

  private makePagedItemRequest(
    authToken: AuthToken,
    userAlias: string,
    pageSize: number,
    lastItem: Status | null
  ): PagedItemRequest<StatusDto> {
    const req: PagedItemRequest<StatusDto> = {
      token: "DUMMYAUTHTOKEN",
      userAlias: userAlias,
      pageSize: pageSize,
      lastItem: lastItem == null ? null : lastItem.dto
    };

    return req;
  }

  public async postStatus(
    authToken: AuthToken,
    newStatus: Status
  ): Promise<void> {
    const req: PostStatusRequest = {
      token: "DUMMYAUTHTOKEN",
      newStatus: newStatus.dto
    }
    return await this.facade.postStatus(req);
  };
}
