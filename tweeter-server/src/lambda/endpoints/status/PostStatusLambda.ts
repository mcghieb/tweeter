import { PostStatusRequest, TweeterResponse } from "tweeter-shared";
import { StatusService } from "../../../model/service/StatusService"
import { authenticatedLambda } from "../LambdaWrapper";

export const handler = authenticatedLambda(async (request: PostStatusRequest): Promise<TweeterResponse> => {
  const service = new StatusService();

  await service.postStatus(
    request.newStatus.user.alias,
    request.newStatus
  );

  return {
    success: true,
    message: null,
  }
})
