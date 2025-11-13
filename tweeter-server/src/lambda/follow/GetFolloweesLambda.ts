import { PagedItemRequest, PagedItemResponse, UserDto } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";

export const handler = async (request: PagedItemRequest<UserDto | null>): Promise<PagedItemResponse<UserDto>> => {
  const service = new FollowService();
  const [items, hasMore] = await service.loadMoreFollowees(
    request.token,
    request.userAlias,
    request.pageSize,
    request.lastItem
  );

  return {
    success: true,
    message: null,
    items: items,
    hasMore: hasMore
  }
}

