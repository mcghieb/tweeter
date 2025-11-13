import { RegisterRequest, LoginResponse } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";

export const handler = async (request: RegisterRequest): Promise<LoginResponse> => {
  const service = new UserService();
  const [user, authToken] = await service.register(
    request.firstName,
    request.lastName,
    request.alias,
    request.password,
    request.userImageBytes,
    request.imageFileExtension
  )

  if (!user) {
    throw new Error("register failed");
  }

  return {
    success: true,
    message: null,
    user: user,
    authToken: authToken.dto
  }
}
