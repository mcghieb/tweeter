import { AuthenticatedRequest } from "tweeter-shared";
import { TweeterResponse } from "tweeter-shared";
import { UserService } from "../../../model/service/UserService";
import { authenticatedLambda } from "../LambdaWrapper";

export const handler = authenticatedLambda(async (request: AuthenticatedRequest): Promise<TweeterResponse> => {
  const service = new UserService();
  await service.logout(request.token)

  return {
    success: true,
    message: null
  }
})
