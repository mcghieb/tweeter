import { AuthToken } from "../../../AuthToken";
import { UserResponse } from "./UserResponse";

export interface LoginResponse extends UserResponse {
  readonly authToken: AuthToken;
}
