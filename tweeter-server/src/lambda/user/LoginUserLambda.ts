import { LoginRequest, LoginResponse } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";

export const handler = async (request: LoginRequest): Promise<LoginResponse> => {
  const service = new UserService();
  const [user, authToken] = await service.login(
    request.alias,
    request.password
  )

  if (!user) {
    throw new Error("Invalid alias or password");
  }

  return {
    success: true,
    message: null,
    user: user,
    authToken: authToken.dto
  }
}
