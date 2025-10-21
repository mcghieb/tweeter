import userEvent, { UserEvent } from "@testing-library/user-event"
import "@testing-library/jest-dom"
import PostStatus from "../../../src/components/postStatus/PostStatus"
import { PostStatusPresenter, PostStatusView } from "../../../src/presenter/post/PostStatusPresenter"
import { render, screen } from "@testing-library/react"
import { instance, mock, spy, verify } from "@typestrong/ts-mockito"
import { AuthToken, User } from "tweeter-shared"
import { useUserContext } from "../../../src/components/user/userInfo/UserInfoHooks"

jest.mock("../../../src/components/user/userInfo/UserInfoHooks", () => ({
  ...jest.requireActual("../../../src/components/user/userInfo/UserInfoHooks"),
  __esModule: true,
  useUserContext: jest.fn(),
}));

describe("Post Status Component", () => {
  const mockUserInstance = instance(mock<User>())
  const mockAuthTokenInstance = instance(mock<AuthToken>())

  beforeAll(() => {
    (useUserContext as jest.Mock).mockReturnValue({
      currentUser: mockUserInstance,
      authToken: mockAuthTokenInstance,
    })
  })

  it("post status and clear buttons disabled on render", () => {
    const { postButton, clearButton } = renderPostStatusAndGetElement();

    buttonsDisabled(postButton, clearButton)
  })

  it("both buttons enabled when text field has text", async () => {
    const { user, postButton, clearButton, inputField } = renderPostStatusAndGetElement();

    await buttonsDisabledThenEnabled(user, inputField, postButton, clearButton)
  })

  it("both buttons are disabled when the text field is cleared", async () => {
    const { user, postButton, clearButton, inputField } = renderPostStatusAndGetElement();

    await buttonsDisabledThenEnabled(user, inputField, postButton, clearButton)

    await user.click(clearButton)
    buttonsDisabled(postButton, clearButton)
  })

  it("calls presenter's postStatus when the Post Status button is pressed", async () => {
    let spiedPresenter: PostStatusPresenter
    const spyPresenterFactory = (view: PostStatusView) => {
      spiedPresenter = spy(new PostStatusPresenter(view))
      return instance(spiedPresenter)
    }

    const { user, postButton, inputField } = renderPostStatusAndGetElement(spyPresenterFactory)
    await buttonsDisabledThenEnabled(user, inputField, postButton)
    await user.click(postButton);

    verify(spiedPresenter!.postStatus(mockAuthTokenInstance, mockUserInstance)).once()
  })
})

function renderPostStatus(spyPresenterFactory?: (view: PostStatusView) => PostStatusPresenter) {
  const trueFactory = (view: PostStatusView) => new PostStatusPresenter(view)
  const presenterFactory = spyPresenterFactory ?? trueFactory

  return render(
    <PostStatus presenterFactory={presenterFactory} />
  )
}

function renderPostStatusAndGetElement(spyPresenterFactory?: (view: PostStatusView) => PostStatusPresenter) {
  const user = userEvent.setup();

  renderPostStatus(spyPresenterFactory);

  const postButton = screen.getByRole("button", { name: /Post Status/i })
  const clearButton = screen.getByRole("button", { name: /Clear/i })
  const inputField = screen.getByPlaceholderText("What's on your mind?")

  return { user, postButton, clearButton, inputField }
}

function buttonsDisabled(...buttons: HTMLElement[]) {
  for (const button of buttons) {
    expect(button).toBeDisabled()
  }
}

function buttonsEnabled(...buttons: HTMLElement[]) {
  for (const button of buttons) {
    expect(button).toBeEnabled()
  }
}

async function buttonsDisabledThenEnabled(user: UserEvent, inputField: HTMLElement, ...buttons: HTMLElement[]) {
  buttonsDisabled(...buttons)
  await user.type(inputField, "asdf")
  buttonsEnabled(...buttons)
}
