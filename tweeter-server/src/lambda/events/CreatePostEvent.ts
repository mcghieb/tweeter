import { FollowService } from "../../model/service/FollowService";
import { SQSEvent } from "aws-lambda";
import { CreatePostEvent, EventManager } from "../../events/EventManager";

const PAGE_SIZE = 25;
const EVENT_MANAGER = EventManager.getInstance();

export const handler = async (event: SQSEvent): Promise<void> => {
  const service = new FollowService();
  let lastUserAlias: string | null = null;
  let hasMore = true;

  if (event.Records.length > 0) {
    const eventBody: CreatePostEvent = JSON.parse(event.Records[0]!.body)

    // Process all followers in batches
    while (hasMore) {
      const [followerAliases, more]: [string[], boolean] = await service.getFollowerAliases(
        eventBody.authorAlias,
        PAGE_SIZE,
        lastUserAlias
      );
      hasMore = more;

      if (followerAliases.length > 0) {
        lastUserAlias = followerAliases[followerAliases.length - 1]!;

        await EVENT_MANAGER.sendFanOutWriteEvent({
          authorAlias: eventBody.authorAlias,
          post: eventBody.post,
          timestamp: eventBody.timestamp,
          followerAliases: followerAliases
        });
      }
    }
  }
}
