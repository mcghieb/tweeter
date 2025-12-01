export interface IFollowDao {
  getFollowers(
    followeeAlias: string,
    pageSize: number,
    lastFollowerAlias: string | null
  ): Promise<[string[], boolean]>;

  getFollowees(
    followerAlias: string,
    pageSize: number,
    lastFolloweeAlias: string | null
  ): Promise<[string[], boolean]>;

  getFollower(
    authToken: string,
    user: string,
    selectedUser: string
  ): Promise<string | null>;

  addFollow(
    authToken: string,
    targetUser: string
  ): Promise<void>;

  removeFollow(
    authToken: string,
    targetUser: string
  ): Promise<void>;
}
