import { Link, useNavigate } from "react-router-dom";
import { Status, Type } from "tweeter-shared";
import { UserNavPresenter } from "../../presenter/user/UserNavPresenter";
import { useRef } from "react";
import { useMessageActions } from "../toaster/MessageHooks";
import { useUserActions, useUserContext } from "../user/userInfo/UserInfoHooks";

interface Props {
  status: Status;
  featurePath: string;
}

const Post = (props: Props) => {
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
    <>
      {props.status.segments.map((segment, index) =>
        segment.type === Type.alias ? (
          <Link
            key={index}
            to={`${props.featurePath}/${segment.text}`}
            onClick={handleClickUser}
          >
            {segment.text}
          </Link>
        ) : segment.type === Type.url ? (
          <a
            key={index}
            href={segment.text}
            target="_blank"
            rel="noopener noreferrer"
          >
            {segment.text}
          </a>
        ) : segment.type === Type.newline ? (
          <br key={index} />
        ) : (
          segment.text
        )
      )}
    </>
  );
};

export default Post;
