import { anything, capture, instance, mock, spy, verify, when } from "@typestrong/ts-mockito";
import { PostStatusPresenter, PostStatusView } from "../../../src/presenter/post/PostStatusPresenter"
import { AuthToken, User } from "tweeter-shared";
import { StatusService } from "../../../src/model.service/StatusService";

describe("PostStatusPresenter", () => {
  let postStatusPresenter: PostStatusPresenter;
  let mockPostStatusPresenterView: PostStatusView;
  let mockService: StatusService;

  const authToken = new AuthToken("asdf", Date.now());
  const currentUser = new User("asdf", "asdf", "asdf", "asdf");
  const expectedMsg = "fake message"
  beforeEach(() => {
    mockPostStatusPresenterView = mock<PostStatusView>();
    const mockPostStatusPresenterViewInstance = instance(mockPostStatusPresenterView);
    when(mockPostStatusPresenterView.displayInfoMessage(anything(), 0)).thenReturn("message1234")

    mockService = mock<StatusService>();
    const mockServiceInstance = instance(mockService);

    const postStatusPresenterSpy = spy(new PostStatusPresenter(mockPostStatusPresenterViewInstance));
    when(postStatusPresenterSpy.statusService).thenReturn(mockServiceInstance);

    postStatusPresenter = instance(postStatusPresenterSpy);
    postStatusPresenter.post = expectedMsg;
  })

  it("tells the view to display a posting status message", async () => {
    await postStatusPresenter.postStatus(authToken, currentUser);
    verify(mockPostStatusPresenterView.displayInfoMessage("Posting status...", 0)).once();
  });

  it("calls postStatus on the post status service with the correct status string and auth token.", async () => {
    await postStatusPresenter.postStatus(authToken, currentUser);

    const [actualAuthToken, status] = capture(mockService.postStatus).last()
    expect(status.post).toBe(expectedMsg)
    expect(actualAuthToken).toBe(authToken)
  })

  it("tells the view to clear the info message that was displayed previously, clear the post, and display a status posted message when successful", async () => {
    await postStatusPresenter.postStatus(authToken, currentUser);

    verify(mockPostStatusPresenterView.deleteMessage(anything())).once();

    verify(mockPostStatusPresenterView.clearPostInput()).once();
    verify(mockPostStatusPresenterView.displayInfoMessage("Status Posted!", 200)).once();
  })

  it("tells the view to clear the info message and display an error message but does not tell it to clear the post or display a status posted message when unsuccesful", async () => {
    let error = new Error("Something went wrong.");
    when(mockService.postStatus(anything(), anything())).thenThrow(error);

    postStatusPresenter.post = "this is probably necessary"
    await postStatusPresenter.postStatus(authToken, currentUser);
    verify(mockPostStatusPresenterView.deleteMessage("message1234")).once();

    verify(mockPostStatusPresenterView.clearPostInput()).never();
    verify(mockPostStatusPresenterView.displayInfoMessage("Status Posted!", 200)).never();
  })
});
