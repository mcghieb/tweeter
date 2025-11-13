import { Buffer } from "buffer";
import { AuthToken, FakeData, UserDto } from "tweeter-shared";
import { Service } from "./Service";

export class UserService implements Service {
  public async getUser(
    authToken: string,
    alias: string
  ): Promise<UserDto | null> {
    // TODO: Replace with the result of calling server
    return await this.getFakeUser(alias)
  };

  public async login(
    alias: string,
    password: string
  ): Promise<[UserDto | null, AuthToken]> {
    // TODO: Replace with the result of calling the server
    const user = FakeData.instance.firstUser;

    if (user === null) {
      throw new Error("Invalid alias or password");
    }

    return [user, FakeData.instance.authToken];
  };

  public async logout(authToken: string): Promise<void> {
    // Pause so we can see the logging out message. Delete when the call to the server is implemented.
    await new Promise((res) => setTimeout(res, 1000));
  };

  public async register(
    firstName: string,
    lastName: string,
    alias: string,
    password: string,
    userImageBytes: Uint8Array,
    imageFileExtension: string
  ): Promise<[UserDto | null, AuthToken]> {
    // Not neded now, but will be needed when you make the request to the server in milestone 3
    const imageStringBase64: string =
      Buffer.from(userImageBytes).toString("base64");

    // TODO: Replace with the result of calling the server
    const user = await this.getFirstFakeUser();

    if (user === null) {
      throw new Error("Invalid registration");
    }

    return [user, FakeData.instance.authToken];
  };

  // returns the correct fake userDto or null if not found
  private async getFakeUser(alias: string): Promise<UserDto | null> {
    return FakeData.instance.findUserByAlias(alias)?.dto ?? null;
  }

  // returns the first fake userDto or null if not found
  private async getFirstFakeUser(): Promise<UserDto | null> {
    return FakeData.instance.firstUser?.dto ?? null;

  }
}
