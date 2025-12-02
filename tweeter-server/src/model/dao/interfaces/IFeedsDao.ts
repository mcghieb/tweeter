import { PostEntity } from "../entity/PostEntity";

export interface IFeedsDao {
  addToFeed(
    receiverAliases: string[],
    authorAlias: string,
    post: string,
    timestamp: number
  ): Promise<void>;

  getFeed(
    receiverAlias: string,
    limit: number,
    lastTimestamp?: number
  ): Promise<PostEntity[]>;

  batchAddToFeed(receiverAlias: string, posts: PostEntity[]): Promise<void>;
}
