import type { GetUserRequest, UserResponse } from "tweeter-shared"
import { UserService } from "../../model/service/UserService"
import { AuthService } from "../../model/service/AuthService";

export const handler = async (request: GetUserRequest): Promise<UserResponse> => {
  const service = new UserService();
  const authService = new AuthService();
  await authService.checkAuthentication(request.token);

  const user = await service.getUser(request.alias);

  return {
    success: true,
    message: null,
    user: user
  }
}
