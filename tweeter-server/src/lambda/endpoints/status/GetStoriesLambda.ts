import { PagedItemRequest, PagedItemResponse, StatusDto } from "tweeter-shared";
import { StatusService } from "../../../model/service/StatusService";
import { authenticatedLambda } from "../LambdaWrapper";

export const handler = authenticatedLambda(async (
  request: PagedItemRequest<StatusDto | null>
): Promise<PagedItemResponse<StatusDto>> => {
  const service = new StatusService();

  const [stories, hasMore] = await service.loadMoreStoryItems(
    request.userAlias,
    request.pageSize,
    request.lastItem
  )

  return {
    success: true,
    message: null,
    items: stories,
    hasMore: hasMore
  }
})
