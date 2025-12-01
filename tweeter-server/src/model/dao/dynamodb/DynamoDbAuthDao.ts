import { AuthToken } from "tweeter-shared";
import { IAuthDao } from "../interfaces/IAuthDao";
import { DeleteCommand, DynamoDBDocumentClient, GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";

export class DynamoDbAuthDao implements IAuthDao {
  private readonly _tableName = "auth";
  private readonly _client: DynamoDBDocumentClient;
  private readonly TOKEN_EXPIRATION = 1000 * 24 * 60 * 60 // 24 hours

  constructor() {
    const dynamoClient = new DynamoDBClient();
    this._client = DynamoDBDocumentClient.from(dynamoClient);
  }

  public async createToken(alias: string): Promise<AuthToken> {
    const authToken: AuthToken = AuthToken.Generate();

    const params = {
      TableName: this._tableName,
      Item: {
        token: authToken.token,
        alias: alias,
        timestamp: authToken.timestamp,
      }
    }

    await this._client.send(new PutCommand(params));
    return authToken;
  }

  public async deleteToken(token: string): Promise<void> {
    const params = {
      TableName: this._tableName,
      Key: {
        token: token,
      }
    }

    await this._client.send(new DeleteCommand(params));
  }

  public async validateToken(token: string): Promise<boolean> {
    const params = {
      TableName: this._tableName,
      Key: {
        token: token
      }
    }

    const result = await this._client.send(new GetCommand(params));
    if (!result.Item) {
      return false;
    }

    const age = Date.now() - result.Item.timestamp;
    if (age > this.TOKEN_EXPIRATION) {
      await this.deleteToken(token);
      return false;
    }

    return true;
  }

  public async getAlias(token: string): Promise<string | null> {
    const params = {
      TableName: this._tableName,
      Key: {
        token: token
      }
    }

    const result = await this._client.send(new GetCommand(params));
    if (!result.Item) {
      return null;
    }

    return result.Item.alias
  }
}
