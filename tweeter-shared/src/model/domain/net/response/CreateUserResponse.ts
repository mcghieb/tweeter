import { AuthToken } from "../../AuthToken";
import { UserResponse } from "./UserResponse";

export interface CreateUserResponse extends UserResponse {
  readonly authToken: AuthToken;
}
