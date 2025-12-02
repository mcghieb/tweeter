import { DynamoDBDocumentClient, PutCommand, PutCommandInput, QueryCommand, QueryCommandInput } from "@aws-sdk/lib-dynamodb";
import { IPostDao } from "../interfaces/IPostDao";
import { DynamoDBClient, } from "@aws-sdk/client-dynamodb";
import { PostEntity } from "../entity/PostEntity";

export class DynamoDbPostDao implements IPostDao {
  private readonly _tableName = "posts";
  private readonly _client: DynamoDBDocumentClient;

  constructor() {
    const dynamoClient = new DynamoDBClient();
    this._client = DynamoDBDocumentClient.from(dynamoClient);
  }

  public async createPost(
    authorAlias: string,
    post: string,
    timestamp: number
  ): Promise<void> {
    const params: PutCommandInput = {
      TableName: this._tableName,
      Item: {
        authorAlias: authorAlias,
        timestamp: timestamp,
        post: post,
      }
    }

    await this._client.send(new PutCommand(params));
  }

  public async getPosts(
    authorAlias: string,
    limit: number,
    lastTimestamp?: number
  ): Promise<PostEntity[]> {
    const params: QueryCommandInput = {
      TableName: this._tableName,
      KeyConditionExpression: "authorAlias = :authorAlias",
      ExpressionAttributeValues: {
        ":authorAlias": authorAlias,
      },
      Limit: limit,
      ScanIndexForward: false,
    };

    if (lastTimestamp) {
      params.ExclusiveStartKey = {
        authorAlias: authorAlias,
        timestamp: lastTimestamp,
      };
    }

    const result = await this._client.send(new QueryCommand(params));
    if (!result.Items) {
      return [];
    }

    const items: PostEntity[] = result.Items.map((item) => {
      return {
        authorAlias: item.authorAlias,
        timestamp: item.timestamp,
        post: item.post,
      };
    });

    return items;
  }
}
