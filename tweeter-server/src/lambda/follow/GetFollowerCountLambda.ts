import { CountRequest, CountResponse } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";

export const handler = async (request: CountRequest): Promise<CountResponse> => {
  const service = new FollowService();
  const count = await service.getFollowerCount(request.token, request.user);

  return {
    success: true,
    message: null,
    count: count
  }
}
