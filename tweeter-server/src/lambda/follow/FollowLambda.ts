import { FollowActionRequest, TweeterResponse } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";

export const handler = async (request: FollowActionRequest): Promise<TweeterResponse> => {
  const service = new FollowService();
  await service.follow(request.token, request.targetUser);

  return {
    success: true,
    message: null
  }
}
