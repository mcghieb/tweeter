import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand, BatchWriteCommand } from "@aws-sdk/lib-dynamodb";

export interface TableDetails {
  name: string;
  pk: string;
  sk?: string;
}

const dynamoClient = new DynamoDBClient();
const client = DynamoDBDocumentClient.from(dynamoClient);

export async function clearTable(table: TableDetails) {
  let deletedCount = 0;
  let lastEvaluatedKey = undefined;

  do {
    if (deletedCount % 1000 == 0 && deletedCount != 0) {
      console.log(`Deleted ${deletedCount} records from ${table.name}`);
    }

    const expressionAttributeNames: Record<string, string> = {
      "#pk": table.pk
    };

    if (table.sk) {
      expressionAttributeNames["#sk"] = table.sk;
    }

    const scanResult: Record<string, any> = await client.send(new ScanCommand({
      TableName: table.name,
      ProjectionExpression: table.sk ? "#pk, #sk" : "#pk",
      ExpressionAttributeNames: expressionAttributeNames,
      ExclusiveStartKey: lastEvaluatedKey,
      Limit: 25
    }));

    if (scanResult.Items && scanResult.Items.length > 0) {
      const deleteRequests = scanResult.Items.map((item: Record<string, any>) => ({
        DeleteRequest: {
          Key: table.sk
            ? { [table.pk]: item[table.pk], [table.sk]: item[table.sk] }
            : { [table.pk]: item[table.pk] }
        }
      }));

      await client.send(new BatchWriteCommand({
        RequestItems: {
          [table.name]: deleteRequests
        }
      }));

      deletedCount += scanResult.Items.length;
    }

    lastEvaluatedKey = scanResult.LastEvaluatedKey;

    // Small delay to avoid throttling (stays well within free tier rate limits)
    await new Promise(resolve => setTimeout(resolve, 100));

  } while (lastEvaluatedKey);

  console.log(`Total items deleted from ${table.name}: ${deletedCount}`);
}

