import type { GetUserRequest, UserResponse } from "tweeter-shared"
import { UserService } from "../../../model/service/UserService"
import { authenticatedLambda } from "../LambdaWrapper";

export const handler = authenticatedLambda(async (request: GetUserRequest): Promise<UserResponse> => {
  const service = new UserService();

  const user = await service.getUser(request.alias);

  return {
    success: true,
    message: null,
    user: user
  }
})
