import { DaoFactory } from "../../model/dao/DaoFactory"
import type { SQSEvent, SQSRecord } from "aws-lambda"
import { IFeedsDao } from "../../model/dao/interfaces/IFeedsDao";
import { FanOutWriteEvent } from "../../events/EventManager";

export const handler = async (event: SQSEvent): Promise<void> => {
  const factory = DaoFactory.getInstance();
  const feedsDao: IFeedsDao = factory.createFeedsDao();

  if (event.Records.length > 0) {
    const eventBody: FanOutWriteEvent = JSON.parse(event.Records[0]!.body);

    // batch write to feedsDao
    await feedsDao.addToFeed(
      eventBody.followerAliases,
      eventBody.authorAlias,
      eventBody.post,
      eventBody.timestamp
    )
  }
}
