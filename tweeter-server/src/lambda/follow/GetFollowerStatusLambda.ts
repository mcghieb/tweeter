import { IsFollowerRequest, IsFollowerResponse } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { AuthService } from "../../model/service/AuthService";

export const handler = async (request: IsFollowerRequest): Promise<IsFollowerResponse> => {
  const service = new FollowService();
  const authService = new AuthService();
  await authService.checkAuthentication(request.token);

  const isFollower = await service.getIsFollowerStatus(request.user, request.selectedUser)

  return {
    success: true,
    message: null,
    isFollower: isFollower
  }
}
