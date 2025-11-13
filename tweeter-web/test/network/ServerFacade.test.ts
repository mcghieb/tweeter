import "isomorphic-fetch"
import { ServerFacade } from "../../src/network/ServerFacade";
import { AuthToken, User, RegisterRequest, PagedItemRequest, UserDto, CountRequest } from "tweeter-shared";

describe("ServerFacade Integration Tests", () => {
  let serverFacade: ServerFacade;

  beforeEach(() => {
    serverFacade = new ServerFacade();
  });

  describe("register", () => {
    it("should successfully register a user and return user and auth token", async () => {
      const request: RegisterRequest = {
        firstName: "Test",
        lastName: "User",
        alias: "@testuser",
        password: "password123",
        userImageBytes: new Uint8Array(),
        imageFileExtension: "png"
      };

      const [user, authToken] = await serverFacade.register(request);

      expect(user).toBeInstanceOf(User);
      expect(user.firstName).toBeDefined();
      expect(user.lastName).toBeDefined();
      expect(user.alias).toBeDefined();
      expect(authToken).toBeInstanceOf(AuthToken);
      expect(authToken.token).toBeDefined();
      expect(authToken.timestamp).toBeGreaterThan(0);
    });
  });

  describe("loadMoreFollowers", () => {
    it("should successfully retrieve a list of followers", async () => {
      const authToken = new AuthToken("dummyToken", Date.now());
      const request: PagedItemRequest<UserDto> = {
        token: authToken.token,
        userAlias: "@allen",
        pageSize: 10,
        lastItem: null
      };

      const [followers, hasMore] = await serverFacade.loadMoreFollowers(request);

      expect(Array.isArray(followers)).toBe(true);
      expect(typeof hasMore).toBe("boolean");

      followers.forEach(follower => {
        expect(follower).toBeInstanceOf(User);
        expect(follower.firstName).toBeDefined();
        expect(follower.lastName).toBeDefined();
        expect(follower.alias).toBeDefined();
      });
    });
  });

  describe("getFollowerCount", () => {
    it("should successfully retrieve follower count for a user", async () => {
      const authToken = new AuthToken("dummyToken", Date.now());
      const user = User.fromDto({
        firstName: "Allen",
        lastName: "Anderson",
        alias: "@allen",
        imageUrl: "https://faculty.cs.byu.edu/~jwilkerson/cs340/tweeter/images/donald_duck.png"
      })
      const request: CountRequest = {
        token: authToken.token,
        user: user!
      };

      const count = await serverFacade.getFollowerCount(request);

      expect(typeof count).toBe("number");
      expect(count).toBeGreaterThanOrEqual(0);
    });
  });

  describe("getFolloweeCount", () => {
    it("should successfully retrieve followee count for a user", async () => {
      const authToken = new AuthToken("dummyToken", Date.now());
      const user = User.fromDto({
        firstName: "Allen",
        lastName: "Anderson",
        alias: "@allen",
        imageUrl: "https://faculty.cs.byu.edu/~jwilkerson/cs340/tweeter/images/donald_duck.png"
      })
      const request: CountRequest = {
        token: authToken.token,
        user: user!
      };

      const count = await serverFacade.getFolloweeCount(request);

      expect(typeof count).toBe("number");
      expect(count).toBeGreaterThanOrEqual(0);
    });
  });
});
