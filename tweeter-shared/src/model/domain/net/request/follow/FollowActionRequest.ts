import { UserDto } from "../../../dto/UserDto";
import { AuthenticatedRequest } from "../AuthenticatedRequest";

export interface FollowActionRequest extends AuthenticatedRequest {
  readonly targetUser: UserDto;
}
