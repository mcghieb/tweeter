import { IFollowDao } from "../interfaces/IFollowDao";
import {
  DynamoDBDocumentClient,
  PutCommand,
  DeleteCommand,
  QueryCommand,
  QueryCommandInput,
  GetCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";

export class DynamoDbFollowDao implements IFollowDao {
  private readonly _client: DynamoDBDocumentClient;
  private readonly _tableName = "follows";

  constructor() {
    const dynamoClient = new DynamoDBClient();
    this._client = DynamoDBDocumentClient.from(dynamoClient);
  }

  // FIXME: remove duplication
  public async getFollowers(
    followeeAlias: string,
    pageSize: number,
    lastFollowerAlias: string | null
  ): Promise<[string[], boolean]> {
    const params: QueryCommandInput = {
      TableName: this._tableName,
      IndexName: "follow_index",
      KeyConditionExpression: "followeeAlias = :followee",
      ExpressionAttributeValues: {
        ":followee": followeeAlias
      },
      Limit: pageSize,
      ExclusiveStartKey: lastFollowerAlias ? {
        followeeAlias: followeeAlias,
        followerAlias: lastFollowerAlias
      } : undefined
    }

    const result = await this._client.send(new QueryCommand(params));
    const items = result.Items?.map((item) => item.followerAlias) ?? []

    return [items, !!result.LastEvaluatedKey]
  }

  // FIXME: remove duplication
  public async getFollowees(
    followerAlias: string,
    pageSize: number,
    lastFolloweeAlias: string | null
  ): Promise<[string[], boolean]> {
    const params: QueryCommandInput = {
      TableName: this._tableName,
      KeyConditionExpression: "followerAlias = :follower",
      ExpressionAttributeValues: {
        ":follower": followerAlias
      },
      Limit: pageSize,
      ExclusiveStartKey: lastFolloweeAlias ? {
        followerAlias: followerAlias,
        followeeAlias: lastFolloweeAlias
      } : undefined
    }

    const result = await this._client.send(new QueryCommand(params));
    const items = result.Items?.map((item) => item.followeeAlias) ?? []

    return [items, !!result.LastEvaluatedKey]
  }

  public async getAllFollowers(followeeAlias: string): Promise<string[]> {
    const allFollowers: string[] = [];
    let lastKey: Record<string, any> | undefined = undefined;

    do {
      const params: QueryCommandInput = {
        TableName: this._tableName,
        IndexName: "follow_index",
        KeyConditionExpression: "followeeAlias = :followee",
        ExpressionAttributeValues: {
          ":followee": followeeAlias,
        },
        ExclusiveStartKey: lastKey,
      };

      const result = await this._client.send(new QueryCommand(params));
      const items = result.Items?.map((item) => item.followerAlias) ?? [];
      allFollowers.push(...items);
      lastKey = result.LastEvaluatedKey;
    } while (lastKey);

    return allFollowers;
  }

  public async checkFollower(
    user: string,
    selectedUser: string
  ): Promise<boolean> {
    const params = {
      TableName: this._tableName,
      Key: {
        followerAlias: user,
        followeeAlias: selectedUser
      }
    }

    // get record from followDao (user, selected): (followerAlias, followeeAlias)
    const result = await this._client.send(new GetCommand(params));
    if (!result.Item) {
      return false;
    }
    return true;
  }

  public async addFollow(currentUser: string, targetUser: string): Promise<void> {
    const params = {
      TableName: this._tableName,
      Item: {
        followerAlias: currentUser,
        followeeAlias: targetUser
      },
    }
    await this._client.send(new PutCommand(params));
  }

  public async removeFollow(currentUser: string, targetUser: string): Promise<void> {
    const params = {
      TableName: this._tableName,
      Key: {
        followerAlias: currentUser,
        followeeAlias: targetUser
      },
    }
    await this._client.send(new DeleteCommand(params));
  }
}
