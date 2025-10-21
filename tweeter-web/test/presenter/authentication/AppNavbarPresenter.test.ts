import { anything, instance, mock, spy, verify, when } from "@typestrong/ts-mockito";
import { AuthToken } from "tweeter-shared";
import { UserService } from "../../../src/model.service/UserService";
import { AppNavbarPresenter, AppNavbarView } from "../../../src/presenter/authentication/AppNavbarPresenter";

describe("AppNavbarPresenter", () => {
  let mockAppNavbarPresenterView: AppNavbarView;
  let appNavbarPresenter: AppNavbarPresenter;
  let mockService: UserService;
  const authToken = new AuthToken("asdf", Date.now());

  beforeEach(() => {
    mockAppNavbarPresenterView = mock<AppNavbarView>();
    const mockAppNavbarPresenterViewInstance = instance(mockAppNavbarPresenterView);
    when(mockAppNavbarPresenterView.displayInfoMessage(anything(), 0)).thenReturn("messageId123")


    const appNavbarPresenterSpy = spy(new AppNavbarPresenter(mockAppNavbarPresenterViewInstance));
    appNavbarPresenter = instance(appNavbarPresenterSpy)

    mockService = mock<UserService>();

    when(appNavbarPresenterSpy.userService).thenReturn(instance(mockService))
  })

  it("tells the view to display a logging out message", async () => {
    await appNavbarPresenter.logout(authToken);
    verify(mockAppNavbarPresenterView.displayInfoMessage("Logging Out...", 0)).once();
  })

  it("calls logout on the user service with the correct auth token", async () => {
    await appNavbarPresenter.logout(authToken);
    verify(mockService.logout(authToken)).once();
  })

  it("tells the view to clear the info message that was displayed previously, clear the user info, and navigate to the login page when successful", async () => {
    await appNavbarPresenter.logout(authToken);

    verify(mockAppNavbarPresenterView.deleteMessage("messageId123")).once();
    verify(mockAppNavbarPresenterView.clearUserInfo()).once();
    verify(mockAppNavbarPresenterView.navigate("/login")).once();

    verify(mockAppNavbarPresenterView.displayErrorMessage(anything())).never()
  })

  it("tells the view to display an error message and does not tell it to clear the info message. clear user info, or navigate to the login page when unsuccesful", async () => {
    let error = new Error("An error ocurred.");
    when(mockService.logout(anything())).thenThrow(error);

    await appNavbarPresenter.logout(authToken);
    verify(mockAppNavbarPresenterView.displayErrorMessage("Failed to log user out because of exception: An error ocurred.")).once()

    verify(mockAppNavbarPresenterView.deleteMessage(anything())).never();
    verify(mockAppNavbarPresenterView.clearUserInfo()).never();
    verify(mockAppNavbarPresenterView.navigate("/login")).never();
  })
})
