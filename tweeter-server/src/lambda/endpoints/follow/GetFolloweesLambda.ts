import { PagedItemRequest, PagedItemResponse, UserDto } from "tweeter-shared";
import { FollowService } from "../../../model/service/FollowService";
import { authenticatedLambda } from "../LambdaWrapper";

export const handler = authenticatedLambda(async (request: PagedItemRequest<UserDto | null>): Promise<PagedItemResponse<UserDto>> => {
  const service = new FollowService();

  const [items, hasMore] = await service.loadMoreFollowees(
    request.userAlias,
    request.pageSize,
    request.lastItem?.alias ?? null
  );

  return {
    success: true,
    message: null,
    items: items,
    hasMore: hasMore
  }
})

