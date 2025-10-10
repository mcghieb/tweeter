import "./Login.css";
import "bootstrap/dist/css/bootstrap.css";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthenticationFormLayout from "../AuthenticationFormLayout";
import useCredentials from "../CredentialHooks";
import UserNamePasswordLayout from "../UsernamePasswordLayout";
import { useMessageActions } from "../../toaster/MessageHooks";
import { useUserActions } from "../../user/userInfo/UserInfoHooks";
import { LoginPresenter, LoginView } from "../../../presenter/LoginPresenter";

interface Props {
  originalUrl?: string;
  presenterFactory: (view: LoginView) => LoginPresenter;
}

const Login = (props: Props) => {
  const { alias, setAlias, password, setPassword } = useCredentials();
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const { updateUserInfo } = useUserActions();
  const { displayErrorMessage } = useMessageActions();

  const view: LoginView = {
    setLoading: (loading: boolean) => setIsLoading(loading),
    showErrorMessage: (msg: string) => displayErrorMessage(msg),
    navigateTo: (url: string) => navigate(url),
    updateUserSession: (user, authToken, remember) => {
      updateUserInfo(user, user, authToken, remember);
    },
  };
  const presenterRef = useRef<LoginPresenter | null>(null);
  if (!presenterRef.current) {
    presenterRef.current = props.presenterFactory(view);
  }

  const checkSubmitButtonStatus = (): boolean => {
    return !alias || !password;
  };

  const loginOnEnter = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key == "Enter" && !checkSubmitButtonStatus()) {
      doLogin();
    }
  };

  const doLogin = async () => {
    await presenterRef.current!.login(
      alias,
      password,
      rememberMe,
      props.originalUrl
    );
  };

  const inputFieldFactory = () => {
    return (
      <UserNamePasswordLayout
        keyDownEvent={loginOnEnter}
        setAlias={setAlias}
        setPassword={setPassword}
      />
    );
  };

  const switchAuthenticationMethodFactory = () => {
    return (
      <div className="mb-3">
        Not registered? <Link to="/register">Register</Link>
      </div>
    );
  };

  return (
    <AuthenticationFormLayout
      headingText="Please Sign In"
      submitButtonLabel="Sign in"
      oAuthHeading="Sign in with:"
      inputFieldFactory={inputFieldFactory}
      switchAuthenticationMethodFactory={switchAuthenticationMethodFactory}
      setRememberMe={setRememberMe}
      submitButtonDisabled={checkSubmitButtonStatus}
      isLoading={isLoading}
      submit={doLogin}
    />
  );
};

export default Login;
