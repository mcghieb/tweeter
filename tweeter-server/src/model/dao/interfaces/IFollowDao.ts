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

  getAllFollowers(followeeAlias: string): Promise<string[]>;

  checkFollower(
    user: string,
    selectedUser: string
  ): Promise<boolean>;

  addFollow(
    currentUser: string,
    targetUser: string
  ): Promise<void>;

  removeFollow(
    currentUser: string,
    targetUser: string
  ): Promise<void>;
}
