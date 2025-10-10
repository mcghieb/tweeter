import { Link, useNavigate, useParams } from "react-router-dom";
import { Status } from "tweeter-shared";
import Post from "./Post";
import { useEffect, useRef } from "react";
import { useUserActions, useUserContext } from "../user/userInfo/UserInfoHooks";
import { useMessageActions } from "../toaster/MessageHooks";
import { UserNavPresenter } from "../../presenter/user/UserNavPresenter";
import { StatusItemPresenter } from "../../presenter/statusItem/StatusItemPresenter";

interface Props {
  status: Status;
  index: number;
  featurePath: string;
}

const StatusItem = (props: Props) => {
  const { setDisplayedUser } = useUserActions();
  const { displayErrorMessage } = useMessageActions();
  const navigate = useNavigate();
  const { displayedUser, authToken } = useUserContext();
  const { displayedUser: displayedUserAliasParam } = useParams();

  const navView = {
    navigate: navigate,
    displayErrorMessage: displayErrorMessage,
    setDisplayedUser: setDisplayedUser,
  };
  const navPresenterRef = useRef<UserNavPresenter | null>(null);
  if (!navPresenterRef.current) {
    navPresenterRef.current = new UserNavPresenter(navView);
  }

  const presenterRef = useRef<StatusItemPresenter | null>(null);
  if (!presenterRef.current) {
    presenterRef.current = new StatusItemPresenter();
  }

  // Update the displayed user context variable whenever the displayedUser url parameter changes. This allows browser forward and back buttons to work correctly.
  useEffect(() => {
    if (
      authToken &&
      displayedUserAliasParam &&
      displayedUserAliasParam != displayedUser!.alias
    ) {
      presenterRef
        .current!.getUser(authToken!, displayedUserAliasParam!)
        .then((toUser) => {
          if (toUser) {
            setDisplayedUser(toUser);
          }
        });
    }
  }, [displayedUserAliasParam]);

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
    <div
      key={props.index}
      className="row mb-3 mx-0 px-0 border rounded bg-white"
    >
      <div className="col bg-light mx-0 px-0">
        <div className="container px-0">
          <div className="row mx-0 px-0">
            <div className="col-auto p-3">
              <img
                src={props.status.user.imageUrl}
                className="img-fluid"
                width="80"
                alt="Posting user"
              />
            </div>
            <div className="col">
              <h2>
                <b>
                  {props.status.user.firstName} {props.status.user.lastName}
                </b>{" "}
                -{" "}
                <Link
                  to={`${props.featurePath}/${props.status.user.alias}`}
                  onClick={handleClickUser}
                >
                  {props.status.user.alias}
                </Link>
              </h2>
              {props.status.formattedDate}
              <br />
              <Post status={props.status} featurePath={props.featurePath} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatusItem;
