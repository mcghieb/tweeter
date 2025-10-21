import "./Login.css";
import "bootstrap/dist/css/bootstrap.css";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthenticationFormLayout from "../AuthenticationFormLayout";
import useCredentials from "../CredentialHooks";
import UserNamePasswordLayout from "../UsernamePasswordLayout";
import { useMessageActions } from "../../toaster/MessageHooks";
import { useUserActions } from "../../user/userInfo/UserInfoHooks";
import { LoginView, LoginPresenter } from "../../../presenter/authentication/LoginPresenter";

interface Props {
  originalUrl?: string;
  presenterFactory: (view: LoginView) => LoginPresenter;
}

const Login = (props: Props) => {
  const { alias, setAlias, password, setPassword } = useCredentials();
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitEnabled, setIsSubmitEnabled] = useState(false);

  const navigate = useNavigate();
  const { updateUserInfo } = useUserActions();
  const { displayErrorMessage } = useMessageActions();

  const view: LoginView = {
    setLoading: (loading: boolean) => setIsLoading(loading),
    displayErrorMessage: (msg: string) => displayErrorMessage(msg),
    navigateTo: (url: string) => navigate(url),
    updateUserSession: (user, authToken, remember) => {
      updateUserInfo(user, user, authToken, remember);
    },
    updateSubmitButtonState: setIsSubmitEnabled,
  };

  const presenterRef = useRef<LoginPresenter | null>(null);
  if (!presenterRef.current) {
    presenterRef.current = props.presenterFactory(view);
  }

  const onAliasChange = (value: string) => {
    doCredentialChange(value, password)
  }

  const onPasswordChange = (value: string) => {
    doCredentialChange(alias, value)
  }

  const doCredentialChange = (alias: string, password: string) => {
    setAlias(alias);
    setPassword(password);
    presenterRef.current!.updateCredentials(alias, password)
  }

  const onRememberMeChange = (value: boolean) => {
    presenterRef.current!.updateRememberMe(value)
  }

  const inputFieldFactory = () => {
    return (
      <UserNamePasswordLayout
        keyDownEvent={(e) => presenterRef.current!.handleKeyDown(e)}
        setAlias={onAliasChange}
        setPassword={onPasswordChange}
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
      setRememberMe={onRememberMeChange}
      submitButtonDisabled={!isSubmitEnabled}
      isLoading={isLoading}
      submit={() => presenterRef.current!.login(props.originalUrl)}
    />
  );
};

export default Login;
