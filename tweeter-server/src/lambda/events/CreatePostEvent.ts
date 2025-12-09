import { UserDto } from "tweeter-shared";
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

    // Add author to their own feed first
    await EVENT_MANAGER.sendFanOutWriteEvent({
      authorAlias: eventBody.authorAlias,
      post: eventBody.post,
      timestamp: eventBody.timestamp,
      followerAliases: [eventBody.authorAlias]
    });

    // Process all followers in batches
    while (hasMore) {
      const [followers, more]: [UserDto[], boolean] = await service.loadMoreFollowers(
        eventBody.authorAlias,
        PAGE_SIZE,
        lastUserAlias
      );
      hasMore = more;

      if (followers.length > 0) {
        lastUserAlias = followers[followers.length - 1]!.alias;
        const followerAliases: string[] = followers.map((user: UserDto) => user.alias);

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
