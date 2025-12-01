import { CountRequest, CountResponse } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { AuthService } from "../../model/service/AuthService";

export const handler = async (request: CountRequest): Promise<CountResponse> => {
  const service = new FollowService();
  const authService = new AuthService();
  await authService.checkAuthentication(request.token);

  const count = await service.getFolloweeCount(request.user);

  return {
    success: true,
    message: null,
    count: count
  }
}
