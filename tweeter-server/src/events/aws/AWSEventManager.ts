import { CreatePostEvent, EventManager, FanOutWriteEvent } from "../EventManager";
import { SQSClient, SendMessageCommand, SendMessageCommandInput } from "@aws-sdk/client-sqs";


export class AWSEventManager extends EventManager {
  private readonly sqsClient = new SQSClient();
  private readonly createPostQueueUrl = "https://sqs.us-east-2.amazonaws.com/693537014765/CreatePostEventQueue";
  private readonly feedWriteQueueUrl = "https://sqs.us-east-2.amazonaws.com/693537014765/FanOutFeedWriteEventQueue";

  public async sendCreatePostEvent(event: CreatePostEvent): Promise<void> {
    const params: SendMessageCommandInput = {
      QueueUrl: this.createPostQueueUrl,
      MessageBody: JSON.stringify(event)
    };

    await this.sendEvent(params)
  }

  public async sendFanOutWriteEvent(event: FanOutWriteEvent): Promise<void> {
    const params: SendMessageCommandInput = {
      QueueUrl: this.feedWriteQueueUrl,
      MessageBody: JSON.stringify(event)
    };

    await this.sendEvent(params)
  }

  private async sendEvent(params: SendMessageCommandInput): Promise<void> {
    try {
      const data = await this.sqsClient.send(new SendMessageCommand(params));
      console.log("Success, message sent. MessageID:", data.MessageId);
    } catch (err) {
      throw err;
    }
  }
}

