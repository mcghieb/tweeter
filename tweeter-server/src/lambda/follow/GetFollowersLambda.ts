import { PagedItemRequest, PagedItemResponse, UserDto } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { AuthService } from "../../model/service/AuthService";

export const handler = async (request: PagedItemRequest<UserDto | null>): Promise<PagedItemResponse<UserDto>> => {
  const service = new FollowService();
  const authService = new AuthService();
  await authService.checkAuthentication(request.token) // throws if not authenticated

  const [items, hasMore] = await service.loadMoreFollowers(
    request.userAlias,
    request.pageSize,
    request.lastItem
  )

  return {
    success: true,
    message: null,
    items: items,
    hasMore: hasMore
  }
}
