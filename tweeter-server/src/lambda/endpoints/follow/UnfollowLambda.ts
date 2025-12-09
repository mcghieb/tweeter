import { FollowActionRequest, TweeterResponse } from "tweeter-shared";
import { FollowService } from "../../../model/service/FollowService";
import { authenticatedLambdaWithAlias } from "../LambdaWrapper";

export const handler = authenticatedLambdaWithAlias(async (request: FollowActionRequest, currentUserAlias: string): Promise<TweeterResponse> => {
  const service = new FollowService();
  await service.unfollow(currentUserAlias, request.targetUser.alias);

  return {
    success: true,
    message: null
  }
})
