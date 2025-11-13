import { CreateUserRequest, CreateUserResponse } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";

export const handler = async (request: CreateUserRequest): Promise<CreateUserResponse> => {
  const service = new UserService();
  const [user, authToken] = await service.register(
    request.firstName,
    request.lastName,
    request.alias,
    request.password,
    request.userImageBytes,
    request.imageFileExtension
  )

  return {
    success: true,
    message: null,
    user: user,
    authToken: authToken
  }
}
