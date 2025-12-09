import { CountRequest, CountResponse } from "tweeter-shared";
import { FollowService } from "../../../model/service/FollowService";
import { authenticatedLambda } from "../LambdaWrapper";

export const handler = authenticatedLambda(async (request: CountRequest): Promise<CountResponse> => {
  const service = new FollowService();

  const count = await service.getFollowerCount(request.user);

  return {
    success: true,
    message: null,
    count: count
  }
})
