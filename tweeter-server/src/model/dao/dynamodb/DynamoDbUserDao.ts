import { IUserDao } from "../interfaces/IUserDao";
import { UserEntity } from "../entity/UserEntity";
import { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";

export class DynamoDbUserDao implements IUserDao {
  private readonly _tableName = "users";
  private readonly _client: DynamoDBDocumentClient;

  constructor() {
    const dynamoClient = new DynamoDBClient();
    this._client = DynamoDBDocumentClient.from(dynamoClient);
  }

  public async getUser(alias: string): Promise<UserEntity | null> {
    const params = {
      TableName: this._tableName,
      Key: {
        alias: alias
      }
    }

    const result = await this._client.send(new GetCommand(params));
    if (!result.Item) {
      return null;
    }

    const entity: UserEntity = {
      alias: alias,
      firstName: result.Item.firstName,
      lastName: result.Item.lastName,
      imageUrl: result.Item.imageUrl,
      passwordHash: result.Item.passwordHash,
      followerCount: result.Item.followerCount,
      followeeCount: result.Item.followeeCount
    }

    return entity
  }

  public async createUser(
    alias: string,
    firstName: string,
    lastName: string,
    imageUrl: string,
    passwordHash: string
  ): Promise<void> {
    const params = {
      TableName: this._tableName,
      Item: {
        alias: alias,
        firstName: firstName,
        lastName: lastName,
        imageUrl: imageUrl,
        passwordHash: passwordHash,
        followerCount: 0,
        followeeCount: 0
      }
    }

    await this._client.send(new PutCommand(params));
  }

  public async updateFollowerCount(
    alias: string,
    delta: number
  ): Promise<void> {
    await this.updateCount(alias, "followerCount", delta)
  }

  public async updateFolloweeCount(
    alias: string,
    delta: number
  ): Promise<void> {
    await this.updateCount(alias, "followeeCount", delta);
  }

  private async updateCount(
    alias: string,
    followeeOrFollower: "followeeCount" | "followerCount",
    delta: number
  ): Promise<void> {
    const params = {
      TableName: this._tableName,
      Key: {
        alias: alias
      },
      UpdateExpression: `SET ${followeeOrFollower} = ${followeeOrFollower} + :delta`,
      ExpressionAttributeValues: {
        ":delta": delta
      }
    }

    await this._client.send(new UpdateCommand(params));
  }
}
