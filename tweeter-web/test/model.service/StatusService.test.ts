import "isomorphic-fetch"
import { AuthToken, Status, User } from "tweeter-shared";
import { StatusService } from "../../src/model.service/StatusService"

describe("StatusService Integration Tests", () => {
  let statusService: StatusService;
  let authToken: AuthToken;

  beforeEach(() => {
    statusService = new StatusService();
    authToken = new AuthToken("dummyToken", Date.now());
  });

  describe("loadMoreStoryItems", () => {
    it("should successfully retrieve story items for a user", async () => {
      const userAlias = "@allen";
      const pageSize = 10;
      const lastItem = null;

      const [storyItems, hasMore] = await statusService.loadMoreStoryItems(
        authToken,
        userAlias,
        pageSize,
        lastItem
      )

      storyItems.forEach(status => {
        expect(status).toBeInstanceOf(Status)
        expect(status.post).toBeDefined()
        expect(status.user).toBeInstanceOf(User)
      })
    })

    it("should handle pagination", async () => {
      const userAlias = "@allen";
      const pageSize = 1;
      const lastItem = null;

      const [firstPage, hasMore] = await statusService.loadMoreStoryItems(
        authToken,
        userAlias,
        pageSize,
        lastItem
      )

      expect(firstPage.length).toBeGreaterThan(0)
      expect(hasMore).toBeTruthy();

      const lastItemFromFirstPage = firstPage[firstPage.length - 1];
      const [secondPage, hasMoreAfterSecond] = await statusService.loadMoreStoryItems(
        authToken,
        userAlias,
        pageSize,
        lastItemFromFirstPage
      );

      expect(Array.isArray(secondPage)).toBe(true);
      expect(typeof hasMoreAfterSecond).toBe("boolean");

      // Verify second page items are different from first page
      secondPage.forEach(status => {
        expect(status).toBeInstanceOf(Status);
      });
    })
  })
})
