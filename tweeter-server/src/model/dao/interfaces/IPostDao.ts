import { PostEntity } from "../entity/PostEntity";

export interface IPostDao {
  createPost(
    authorAlias: string,
    post: string,
    timestamp: number
  ): Promise<void>;

  getPosts(
    authorAlias: string,
    limit: number,
    lastTimestamp?: number
  ): Promise<PostEntity[]>;
}
