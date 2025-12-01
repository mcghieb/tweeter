import { IFollowDao } from "../interfaces/IFollowDao";
import {
  DynamoDBDocumentClient,
  PutCommand,
  DeleteCommand,
  QueryCommand,
  GetCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";

export class DynamoDbFollowDao implements IFollowDao {
  private readonly _client: DynamoDBDocumentClient;
  private readonly _tableName = "follow";

  constructor() {
    const dynamoClient = new DynamoDBClient({ region: "us-east-2" });
    this._client = DynamoDBDocumentClient.from(dynamoClient);
  }

  getFollowers(
    followeeAlias: string,
    pageSize: number,
    lastFollowerAlias: string | null
  ): Promise<[string[], boolean]> {
    throw new Error("Method not implemented.");
  }

  getFollowees(
    followerAlias: string,
    pageSize: number,
    lastFolloweeAlias: string | null
  ): Promise<[string[], boolean]> {
    throw new Error("Method not implemented.");
  }

  getFollower(
    authToken: string,
    user: string,
    selectedUser: string
  ): Promise<string | null> {
    throw new Error("Method not implemented.");
  }

  addFollow(authToken: string, targetUser: string): Promise<void> {
    throw new Error("Method not implemented.");
  }

  removeFollow(authToken: string, targetUser: string): Promise<void> {
    throw new Error("Method not implemented.");
  }
}
