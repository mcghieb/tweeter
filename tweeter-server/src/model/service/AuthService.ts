import { UserDto } from "tweeter-shared";
import { DaoFactory } from "../dao/DaoFactory";
import { IAuthDao } from "../dao/interfaces/IAuthDao";
import { Service } from "./Service";

export class AuthService implements Service {
  private _authDao: IAuthDao;

  constructor() {
    const factory = DaoFactory.getInstance();
    this._authDao = factory.createAuthDao();
  }

  // Throws 401 if not authenticated
  public async checkAuthentication(token: string): Promise<void> {
    const validToken = await this._authDao.validateToken(token);
    if (!validToken) {
      throw new Error("[Unauthenticated]")
    }
  }

  // Throws 403 if user is not the owner of this token
  public async checkAuthorization(token: string, user: UserDto) {
    const alias = await this.getAlias(token);

    if (alias !== user.alias) {
      throw new Error("[Unauthorized]") // throws 403
    }
  }

  public async getAlias(token: string): Promise<string> {
    this.checkAuthentication(token); // will throw 401 early if unauthenticated
    const alias = await this._authDao.getAlias(token);
    return alias! // if a 401 is not thrown this will always be here
  }
}
