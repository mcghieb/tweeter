import { MemoryRouter } from "react-router-dom"
import Login from "../../../../src/components/authentication/login/Login"
import { render, screen } from "@testing-library/react"
import { UserEvent, userEvent } from "@testing-library/user-event"
import { LoginPresenter, LoginView } from "../../../../src/presenter/authentication/LoginPresenter"
import "@testing-library/jest-dom"
import { library } from "@fortawesome/fontawesome-svg-core";
import { fab } from "@fortawesome/free-brands-svg-icons";
import { instance, mock, verify, when } from "@typestrong/ts-mockito";

library.add(fab)

describe("Login Component", () => {
  it("starts with the sign in button disabled", () => {
    const { signInButton } = renderLoginAndGetElement("/");

    expect(signInButton).toBeDisabled();
  })

  it("enables the sign in button if both alias and password fields have text", async () => {
    const { user, signInButton, aliasField, passwordField } = renderLoginAndGetElement("/");

    await buttonEnabled(user, signInButton, aliasField, passwordField)
  })

  it("disables the sign in button if either alias or password field is cleared", async () => {
    const { user, signInButton, aliasField, passwordField } = renderLoginAndGetElement("/");

    await buttonEnabled(user, signInButton, aliasField, passwordField)

    await user.clear(aliasField);
    expect(signInButton).toBeDisabled();

    await user.type(aliasField, "a");
    expect(signInButton).toBeEnabled();

    await user.clear(passwordField);
    expect(signInButton).toBeDisabled();
  })

  it("calls the presenter's login method with correct parameters when the sign in button is pressed", async () => {
    const mockPresenter = mock<LoginPresenter>()
    const mockPresenterInstance = instance(mockPresenter)
    // this allows the mock to call the capturedView correctly
    let capturedView: LoginView | null = null
    const mockPresenterFactory = (view: LoginView) => {
      capturedView = view
      when(mockPresenter.updateCredentials(alias, password)).thenCall(() => {
        capturedView!.updateSubmitButtonState(true)
      })
      return mockPresenterInstance
    }

    const originalUrl = "http://somewhere.com"
    const alias = "a"
    const password = "b"

    const { user, signInButton, aliasField, passwordField } = renderLoginAndGetElement(originalUrl, mockPresenterFactory)
    await user.type(aliasField, alias);
    await user.type(passwordField, password);
    await user.click(signInButton);

    verify(mockPresenter.login(originalUrl)).once()
  })
})

function renderLogin(originalUrl: string, mockPresenterFactory?: (view: LoginView) => LoginPresenter) {
  const truePresenterFactory = (view: LoginView) => new LoginPresenter(view);
  const presenterFactory = mockPresenterFactory ?? truePresenterFactory;

  return render(
    <MemoryRouter>
      <Login originalUrl={originalUrl} presenterFactory={presenterFactory} />
    </MemoryRouter>
  );
}

function renderLoginAndGetElement(originalUrl: string, mockPresenterFactory?: (view: LoginView) => LoginPresenter) {
  const user = userEvent.setup();

  renderLogin(originalUrl, mockPresenterFactory);

  const signInButton = screen.getByRole("button", { name: /Sign in/i });
  const aliasField = screen.getByLabelText("alias");
  const passwordField = screen.getByLabelText("password");

  return { user, signInButton, aliasField, passwordField };
}

async function buttonEnabled(user: UserEvent, signInButton: HTMLElement, ...fields: HTMLElement[]) {
  for (const field of fields) {
    await user.type(field, "a");
  }
  expect(signInButton).toBeEnabled();
}
