import type { GetUserRequest, UserResponse } from "tweeter-shared"
import { UserService } from "../../model/service/UserService"

export const handler = async (request: GetUserRequest): Promise<UserResponse> => {
  try {
    const service = new UserService();
    const user = await service.getUser(request.token, request.alias);

    return {
      success: true,
      message: null,
      user: user
    }
  } catch (error) {
    throw error;
  }
}
