import "isomorphic-fetch";
import { StatusService } from "../../src/model.service/StatusService";
import { ServerFacade } from "../../src/network/ServerFacade";
import { AuthToken, LoginRequest, PagedItemRequest, StatusDto, User } from "tweeter-shared";
import { anything, instance, mock, spy, verify, when } from "@typestrong/ts-mockito";
import { PostStatusPresenter, PostStatusView } from "../../src/presenter/post/PostStatusPresenter";

describe("Post Status Integration Tests", () => {
  let statusServiceSpy: StatusService;
  let presenter: PostStatusPresenter;
  let mockView: PostStatusView;
  let serverFacade: ServerFacade;

  beforeEach(() => {
    mockView = mock<PostStatusView>();
    const mockViewInstance = instance(mockView);

    statusServiceSpy = spy(new StatusService());
    const statusServiceInstance = instance(statusServiceSpy);

    const presenterSpy = spy(new PostStatusPresenter(mockViewInstance));
    when(presenterSpy.statusService).thenReturn(statusServiceInstance);

    presenter = instance(presenterSpy);
    serverFacade = new ServerFacade();
  })

  it("postStatus", async () => {
    // login user access serverfacade or client side service class.
    const loginRequest: LoginRequest = {
      alias: "@daisy",
      password: "password",
    }
    const [user, authToken] = await serverFacade.login(loginRequest);
    expect(user).toBeInstanceOf(User);
    expect(authToken).toBeInstanceOf(AuthToken);

    // post status by calling postStatus on presenter
    const testPostString = "This is a test post."
    presenter.post = testPostString;
    await presenter.postStatus(authToken, user);

    // verify that message was displayed to user through the view
    verify(mockView.displayInfoMessage("Status Posted!", 200)).once();

    // retrieve the user's story from the server to verify that new status was added to user's story and all status details are correct
    const storyRequest: PagedItemRequest<StatusDto> = {
      token: authToken.token,
      userAlias: user.alias,
      pageSize: 10,
      lastItem: null
    };
    const [storyItems, _] = await serverFacade.loadMoreStoryItems(storyRequest);

    expect(storyItems.length).toBeGreaterThan(0);
    const newestStatus = storyItems[0];
    expect(newestStatus.post).toBe(testPostString);
    expect(newestStatus.user.alias).toBe(user.alias);
  })
});
