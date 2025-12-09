import {
  DynamoDBDocumentClient,
  BatchWriteCommand,
  BatchWriteCommandInput,
  QueryCommand,
  QueryCommandInput,
} from "@aws-sdk/lib-dynamodb";
import { PostEntity } from "../entity/PostEntity";
import { IFeedsDao } from "../interfaces/IFeedsDao";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";

export class DynamoDbFeedsDao implements IFeedsDao {
  private readonly _tableName = "feeds";
  private readonly _client: DynamoDBDocumentClient;

  constructor() {
    const dynamoClient = new DynamoDBClient();
    this._client = DynamoDBDocumentClient.from(dynamoClient);
  }

  public async addToFeed(
    receiverAliases: string[],
    authorAlias: string,
    post: string,
    timestamp: number
  ): Promise<void> {
    const batches = this.createBatches(
      receiverAliases,
      authorAlias,
      post,
      timestamp
    );

    for (const batch of batches) {
      await this.batchWriteWithRetry(batch);
    }
  }

  private async batchWriteWithRetry(
    batch: any[],
    retryCount: number = 0
  ): Promise<void> {
    const params: BatchWriteCommandInput = {
      RequestItems: {
        [this._tableName]: batch,
      },
    };

    const response = await this._client.send(new BatchWriteCommand(params));

    // Retry unprocessed items with exponential backoff
    const unprocessedItems = response.UnprocessedItems?.[this._tableName];
    if (unprocessedItems && unprocessedItems.length > 0) {
      if (retryCount < 5) {
        const delay = Math.pow(2, retryCount) * 100; // 100ms, 200ms, 400ms, 800ms, 1600ms
        await new Promise(resolve => setTimeout(resolve, delay));
        await this.batchWriteWithRetry(unprocessedItems, retryCount + 1);
      } else {
        console.error(`Failed to write ${unprocessedItems.length} items after 5 retries`);
        throw new Error("Max retries exceeded for DynamoDB BatchWrite");
      }
    }
  }

  public async getFeed(
    receiverAlias: string,
    limit: number,
    lastTimestamp?: number
  ): Promise<PostEntity[]> {
    const params: QueryCommandInput = {
      TableName: this._tableName,
      KeyConditionExpression: "receiverAlias = :receiverAlias",
      ExpressionAttributeValues: {
        ":receiverAlias": receiverAlias,
      },
      Limit: limit,
      ScanIndexForward: false,
    };

    if (lastTimestamp) {
      params.ExclusiveStartKey = {
        receiverAlias: receiverAlias,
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

  public async batchAddToFeed(
    receiverAlias: string,
    posts: PostEntity[]
  ): Promise<void> {
    const batches = this.createBatchesForReceiver(receiverAlias, posts);

    for (const batch of batches) {
      await this.batchWriteWithRetry(batch);
    }
  }

  private createBatches(
    receiverAliases: string[],
    authorAlias: string,
    post: string,
    timestamp: number
  ) {
    const putRequests = receiverAliases.map((receiverAlias) => ({
      PutRequest: {
        Item: {
          receiverAlias: receiverAlias,
          timestamp: timestamp,
          authorAlias: authorAlias,
          post: post,
        },
      },
    }));

    return this.chunkArray(putRequests, 25);
  }

  private createBatchesForReceiver(receiverAlias: string, posts: PostEntity[]) {
    const putRequests = posts.map((post) => ({
      PutRequest: {
        Item: {
          receiverAlias: receiverAlias,
          timestamp: post.timestamp,
          authorAlias: post.authorAlias,
          post: post.post,
        },
      },
    }));

    return this.chunkArray(putRequests, 25);
  }

  private chunkArray<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }
}
