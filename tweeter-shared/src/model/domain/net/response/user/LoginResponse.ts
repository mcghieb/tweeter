import { AuthTokenDto } from "../../../dto/AuthTokenDto";
import { UserResponse } from "./UserResponse";

export interface LoginResponse extends UserResponse {
  readonly authToken: AuthTokenDto;
}
