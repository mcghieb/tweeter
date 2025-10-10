import { useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User } from "tweeter-shared";
import { UserNavPresenter } from "../../../presenter/user/UserNavPresenter";
import { useMessageActions } from "../../toaster/MessageHooks";
import { useUserActions, useUserContext } from "../userInfo/UserInfoHooks";

interface Props {
  user: User;
  featurePath: string;
}

const UserItem = (props: Props) => {
  const { setDisplayedUser } = useUserActions();
  const { displayErrorMessage } = useMessageActions();
  const navigate = useNavigate();
  const { displayedUser, authToken } = useUserContext();

  const navView = {
    navigate: navigate,
    displayErrorMessage: displayErrorMessage,
    setDisplayedUser: setDisplayedUser,
  };
  const navPresenterRef = useRef<UserNavPresenter | null>(null);
  if (!navPresenterRef.current) {
    navPresenterRef.current = new UserNavPresenter(navView);
  }

  const handleClickUser = async (event: React.MouseEvent) => {
    event.preventDefault();
    const target = event.currentTarget.textContent!;
    navPresenterRef.current!.navigateToUser(
      authToken!,
      displayedUser,
      props.featurePath,
      target
    );
  };

  return (
    <div className="col bg-light mx-0 px-0">
      <div className="container px-0">
        <div className="row mx-0 px-0">
          <div className="col-auto p-3">
            <img
              src={props.user.imageUrl}
              className="img-fluid"
              width="80"
              alt="Posting user"
            />
          </div>
          <div className="col">
            <h2>
              <b>
                {props.user.firstName} {props.user.lastName}
              </b>{" "}
              -{" "}
              <Link
                to={`${props.featurePath}/${props.user.alias}`}
                onClick={handleClickUser}
              >
                {props.user.alias}
              </Link>
            </h2>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserItem;
