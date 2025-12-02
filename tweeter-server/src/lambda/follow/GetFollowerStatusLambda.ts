import { IsFollowerRequest, IsFollowerResponse } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { AuthService } from "../../model/service/AuthService";
import { authenticatedLambda } from "../LambdaWrapper";

export const handler = authenticatedLambda(async (request: IsFollowerRequest): Promise<IsFollowerResponse> => {
  const service = new FollowService();

  const isFollower = await service.getIsFollowerStatus(request.user, request.selectedUser)

  return {
    success: true,
    message: null,
    isFollower: isFollower
  }
})
