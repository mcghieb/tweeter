import { LoginRequest, LoginResponse } from "tweeter-shared";
import { UserService } from "../../../model/service/UserService";
import { lambda } from "../LambdaWrapper";

export const handler = lambda(async (request: LoginRequest): Promise<LoginResponse> => {
  const service = new UserService();
  const [user, authToken] = await service.login(
    request.alias,
    request.password
  )

  return {
    success: true,
    message: null,
    user: user,
    authToken: authToken
  }
});
