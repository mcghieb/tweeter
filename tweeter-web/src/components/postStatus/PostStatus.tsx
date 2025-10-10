import "./PostStatus.css";
import { useRef, useState } from "react";
import { useMessageActions } from "../toaster/MessageHooks";
import { useUserContext } from "../user/userInfo/UserInfoHooks";
import {
  PostStatusPresenter,
  PostStatusView,
} from "../../presenter/postStatus/PostStatusPresenter";

interface Props {
  presenterFactory: (view: PostStatusView) => PostStatusPresenter;
}

const PostStatus = (props: Props) => {
  const { displayInfoMessage, displayErrorMessage, deleteMessage } =
    useMessageActions();
  const { currentUser, authToken } = useUserContext();
  const [post, setPost] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const view: PostStatusView = {
    showInfoMessage: (msg, duration) => displayInfoMessage(msg, duration),
    showErrorMessage: (msg) => displayErrorMessage(msg),
    clearMessage: (messageID) => deleteMessage(messageID),
    setIsLoading: (enable) => setIsLoading(enable),
    clearPostInput: () => setPost(""),
  };
  const presenterRef = useRef<PostStatusPresenter | null>(null);
  if (!presenterRef.current) {
    presenterRef.current = props.presenterFactory(view);
  }

  const submitPost = async (event: React.MouseEvent) => {
    event.preventDefault();
    presenterRef.current!.postStatus(authToken!, currentUser!);
  };

  const clearPost = (event: React.MouseEvent) => {
    event.preventDefault();
    presenterRef.current!.clearPost();
  };

  const updatePost = (value: string) => {
    setPost(value);
    presenterRef.current!.post = value;
  };

  return (
    <form>
      <div className="form-group mb-3">
        <textarea
          className="form-control"
          id="postStatusTextArea"
          rows={10}
          placeholder="What's on your mind?"
          value={post}
          onChange={(event) => {
            updatePost(event.target.value);
          }}
        />
      </div>
      <div className="form-group">
        <button
          id="postStatusButton"
          className="btn btn-md btn-primary me-1"
          type="button"
          disabled={presenterRef.current!.isPostDisabled(
            authToken,
            currentUser
          )}
          style={{ width: "8em" }}
          onClick={submitPost}
        >
          {isLoading ? (
            <span
              className="spinner-border spinner-border-sm"
              role="status"
              aria-hidden="true"
            ></span>
          ) : (
            <div>Post Status</div>
          )}
        </button>
        <button
          id="clearStatusButton"
          className="btn btn-md btn-secondary"
          type="button"
          disabled={presenterRef.current!.isPostDisabled(
            authToken,
            currentUser
          )}
          onClick={clearPost}
        >
          Clear
        </button>
      </div>
    </form>
  );
};

export default PostStatus;
