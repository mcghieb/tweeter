import { AuthToken } from "tweeter-shared";

export interface IAuthDao {
  createToken(alias: string): Promise<AuthToken>;
  deleteToken(alias: string): Promise<void>;
  validateToken(token: string): Promise<boolean>;
  getAlias(token: string): Promise<string | null>;
}
