import { Buffer } from "buffer";
import { AuthToken, User, FakeData, GetUserRequest, LoginRequest, RegisterRequest, AuthenticatedRequest } from "tweeter-shared";
import { Service } from "./Service";

export class UserService extends Service {
  public async getUser(
    authToken: AuthToken,
    alias: string
  ): Promise<User | null> {
    const request: GetUserRequest = {
      token: "DUMMYTOKEN",
      alias: alias
    }
    return await this.facade.getUser(request)
  };

  public async login(
    alias: string,
    password: string
  ): Promise<[User, AuthToken]> {
    const request: LoginRequest = {
      alias: alias,
      password: password
    }
    const [user, token] = await this.facade.login(request)

    if (user === null) {
      throw new Error("Invalid alias or password");
    }

    return [user, token];
  };

  public async logout(authToken: AuthToken): Promise<void> {
    const request: AuthenticatedRequest = {
      token: authToken.token
    }
    await this.facade.logout(request);
  };

  public async register(
    firstName: string,
    lastName: string,
    alias: string,
    password: string,
    userImageBytes: Uint8Array,
    imageFileExtension: string
  ): Promise<[User, AuthToken]> {
    const request: RegisterRequest = {
      firstName: firstName,
      lastName: lastName,
      alias: alias,
      password: password,
      userImageBytes: userImageBytes,
      imageFileExtension: imageFileExtension
    }
    const [user, token] = await this.facade.register(request)

    if (user === null) {
      throw new Error("Invalid registration");
    }

    return [user, token];
  };

}
