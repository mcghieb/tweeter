import { FollowActionRequest, TweeterResponse } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { AuthService } from "../../model/service/AuthService";

export const handler = async (request: FollowActionRequest): Promise<TweeterResponse> => {
  const service = new FollowService();
  const authService = new AuthService();
  await authService.checkAuthentication(request.token);
  const currentUserAlias = await authService.getAlias(request.token);

  await service.unfollow(currentUserAlias, request.targetUser);

  return {
    success: true,
    message: null
  }
}
