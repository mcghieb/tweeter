import { AuthToken, AuthTokenDto, UserDto } from "tweeter-shared";
import { Service } from "./Service";
import { DaoFactory } from "../dao/DaoFactory";
import { IAuthDao } from "../dao/interfaces/IAuthDao";
import { IUserDao } from "../dao/interfaces/IUserDao";
import bcrypt from "bcryptjs";
import { UserEntity } from "../dao/entity/UserEntity";
import { IImageDao } from "../dao/interfaces/IImageDao";

// FIXME: throw string values need to map to api-gateway integration responses
// for correct error code propagation.
export class UserService implements Service {
  private _authDao: IAuthDao;
  private _userDao: IUserDao;
  private _imageDao: IImageDao;

  constructor() {
    const factory = DaoFactory.getInstance();
    this._authDao = factory.createAuthDao();
    this._userDao = factory.createUserDao();
    this._imageDao = factory.createImageDao();
  }

  public async getUser(
    authToken: string,
    alias: string
  ): Promise<UserDto> {
    if (!(await this._authDao.validateToken(authToken))) {
      throw new Error("Not authenticated");
    }
    const user = await this._userDao.getUser(alias);

    if (!user) {
      throw new Error("Invalid alias");
    }

    const dto: UserDto = {
      firstName: user.firstName,
      lastName: user.lastName,
      alias: user.alias,
      imageUrl: user.imageUrl,
    }
    return dto
  };

  // returns a userDto and authToken
  public async login(
    alias: string,
    password: string
  ): Promise<[UserDto, AuthTokenDto]> {
    const user: UserEntity | null = await this._userDao.getUser(alias);
    if (!user) {
      throw new Error("Invalid alias or password");
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      throw new Error("Invalid alias or password");
    }

    const userDto: UserDto = {
      firstName: user.firstName,
      lastName: user.lastName,
      alias: user.alias,
      imageUrl: user.imageUrl,
    }
    const authToken: AuthToken = await this._authDao.createToken(alias);

    const authTokenDto: AuthTokenDto = {
      token: authToken.token,
      timestamp: authToken.timestamp,
    }
    // return a UserDto and auth token
    return [userDto, authTokenDto];
  };

  public async logout(authToken: string): Promise<void> {
    await this._authDao.deleteToken(authToken);
  };

  public async register(
    firstName: string,
    lastName: string,
    alias: string,
    password: string,
    userImageBytes: Uint8Array,
    imageFileExtension: string
  ): Promise<[UserDto, AuthTokenDto]> {
    // check if user exists, throw if so
    const isUser = await this._userDao.getUser(alias)
    if (isUser) {
      throw new Error("register failed");
    }

    // do image stuff and return the link to the s3 bucket
    const imageBytes = Buffer.from(userImageBytes);
    const imageFilename = `${alias}.${imageFileExtension}`;
    const imageUrl = await this._imageDao.uploadImage(imageFilename, imageBytes);

    // encrypt password
    const password_hash = await bcrypt.hash(password, 10);

    // add user to the user table
    await this._userDao.createUser(alias, firstName, lastName, imageUrl, password_hash);

    const [userDto, authToken] = await this.login(alias, password);
    return [userDto, authToken];
  };
}
