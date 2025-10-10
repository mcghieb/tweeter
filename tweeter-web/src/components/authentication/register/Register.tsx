import "./Register.css";
import "bootstrap/dist/css/bootstrap.css";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthenticationFormLayout from "../AuthenticationFormLayout";
import UserNamePasswordLayout from "../UsernamePasswordLayout";
import { useMessageActions } from "../../toaster/MessageHooks";
import { useUserActions } from "../../user/userInfo/UserInfoHooks";
import {
  RegisterPresenter,
  RegisterView,
} from "../../../presenter/authentication/RegisterPresenter";

interface Props {
  presenterFactory: (view: RegisterView) => RegisterPresenter;
}

const Register = (props: Props) => {
  const [imageUrl, setImageUrl] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const { updateUserInfo } = useUserActions();
  const { displayErrorMessage } = useMessageActions();

  const view: RegisterView = {
    setIsLoading: (enable) => setIsLoading(enable),
    displayErrorMessage: (message) => displayErrorMessage(message),
    navigateToFeed: (userAlias: string) => navigate(`/feed/${userAlias}`),
    updateUserInfo: (user, authToken, remember) =>
      updateUserInfo(user, user, authToken, remember),
    setImageUrl: setImageUrl,
  };
  const presenterRef = useRef<RegisterPresenter | null>(null);
  if (!presenterRef.current) {
    presenterRef.current = props.presenterFactory(view);
  }

  const updateAlias = (value: string) => {
    presenterRef.current!.alias = value;
  };

  const updatePassword = (value: string) => {
    presenterRef.current!.password = value;
  };

  const updateRememberMe = (value: boolean) => {
    presenterRef.current!.rememberMe = value;
  };

  const inputFieldFactory = () => {
    return (
      <>
        <div className="form-floating">
          <input
            type="text"
            className="form-control"
            size={50}
            id="firstNameInput"
            placeholder="First Name"
            onKeyDown={(e) => presenterRef.current!.keydown(e)}
            onChange={(event) =>
              (presenterRef.current!.firstName = event.target.value)
            }
          />
          <label htmlFor="firstNameInput">First Name</label>
        </div>

        <div className="form-floating">
          <input
            type="text"
            className="form-control"
            size={50}
            id="lastNameInput"
            placeholder="Last Name"
            onKeyDown={(e) => presenterRef.current!.keydown(e)}
            onChange={(event) =>
              (presenterRef.current!.lastName = event.target.value)
            }
          />
          <label htmlFor="lastNameInput">Last Name</label>
        </div>

        <UserNamePasswordLayout
          keyDownEvent={(e) => presenterRef.current!.keydown(e)}
          setAlias={updateAlias}
          setPassword={updatePassword}
        />

        <div className="form-floating mb-3">
          <input
            type="file"
            className="d-inline-block py-5 px-4 form-control bottom"
            id="imageFileInput"
            onKeyDown={(e) => presenterRef.current!.keydown(e)}
            onChange={(e) => presenterRef.current!.handleFileChange(e)}
          />
          {imageUrl.length > 0 && (
            <>
              <label htmlFor="imageFileInput">User Image</label>
              <img src={imageUrl} className="img-thumbnail" alt=""></img>
            </>
          )}
        </div>
      </>
    );
  };

  const switchAuthenticationMethodFactory = () => {
    return (
      <div className="mb-3">
        Algready registered? <Link to="/login">Sign in</Link>
      </div>
    );
  };

  return (
    <AuthenticationFormLayout
      headingText="Please Register"
      submitButtonLabel="Register"
      oAuthHeading="Register with:"
      inputFieldFactory={inputFieldFactory}
      switchAuthenticationMethodFactory={switchAuthenticationMethodFactory}
      setRememberMe={updateRememberMe}
      submitButtonDisabled={!presenterRef.current!.isFormComplete()}
      isLoading={isLoading}
      submit={presenterRef.current!.register}
    />
  );
};

export default Register;
