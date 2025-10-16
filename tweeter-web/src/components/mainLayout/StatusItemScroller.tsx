import { Status } from "tweeter-shared";
import { useState, useEffect, useRef } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import AmbiguousItem from "../statusItem/AmbiguousItem";
import { useMessageActions } from "../toaster/MessageHooks";
import { useUserContext } from "../user/userInfo/UserInfoHooks";
import { StatusItemPresenter, } from "../../presenter/mainLayout/StatusItemPresenter";
import { PagedItemView } from "../../presenter/PagedItemPresenter";

interface Props {
  featureDescription: string;
  featureURL: string;
  presenterFactory: (listener: PagedItemView<Status>) => StatusItemPresenter; // returns followee/follower presenter
}

const StatusItemScroller = (props: Props) => {
  const { displayErrorMessage } = useMessageActions();
  const [items, setItems] = useState<Status[]>([]);
  const { displayedUser, authToken } = useUserContext();

  // Initialize the component whenever the displayed user changes
  useEffect(() => {
    reset();
    loadMoreItems();
  }, [displayedUser]);

  const listener: PagedItemView<Status> = {
    addItems: (newItems: Status[]) =>
      setItems((previousItems) => [...previousItems, ...newItems]),
    displayErrorMessage: displayErrorMessage,
  };
  const presenterRef = useRef<StatusItemPresenter | null>(null);
  if (!presenterRef.current) {
    presenterRef.current = props.presenterFactory(listener);
  }

  const loadMoreItems = async () => {
    presenterRef.current!.loadMoreItems(authToken!, displayedUser!.alias);
  };

  const reset = async () => {
    setItems(() => []);
    presenterRef.current!.reset();
  };

  return (
    <div className="container px-0 overflow-visible vh-100">
      <InfiniteScroll
        className="pr-0 mr-0"
        dataLength={items.length}
        next={loadMoreItems}
        hasMore={presenterRef.current!.hasMoreItems}
        loader={<h4>Loading...</h4>}
      >
        {items.map((item, index) => (
          <AmbiguousItem
            key={`status-${index}`}
            status={item}
            index={index}
            featurePath={props.featureURL}
          />
        ))}
      </InfiniteScroll>
    </div>
  );
};

export default StatusItemScroller;
