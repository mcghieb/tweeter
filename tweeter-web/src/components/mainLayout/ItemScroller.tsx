import { ReactNode, useEffect, useRef, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { useParams } from "react-router-dom";
import { PagedItemPresenter, PagedItemView } from "../../presenter/PagedItemPresenter";
import { useMessageActions } from "../toaster/MessageHooks";
import { useUserActions, useUserContext } from "../user/userInfo/UserInfoHooks";

interface Props<T, P extends PagedItemPresenter<T, any>> {
  featureURL: string;
  presenterFactory: (listener: PagedItemView<T>) => P; // returns followee/follower presenter
  renderItem: (item: T, index: number, path: string) => ReactNode;
  handleUserParams: boolean;
}

const ItemScroller = <T, P extends PagedItemPresenter<T, any>>(props: Props<T, P>) => {
  const { displayErrorMessage } = useMessageActions();
  const [items, setItems] = useState<T[]>([]);
  const { displayedUser, authToken } = useUserContext();
  const { setDisplayedUser } = useUserActions();
  const { displayedUser: displayedUserAliasParam } = useParams();

  const listener: PagedItemView<T> = {
    addItems: (newItems: T[]) =>
      setItems((previousItems) => [...previousItems, ...newItems]),
    displayErrorMessage: displayErrorMessage,
  };
  const presenterRef = useRef<P | null>(null);
  if (!presenterRef.current) {
    presenterRef.current = props.presenterFactory(listener);
  }

  // Update the displayed user context variable whenever the displayedUser url parameter changes. This allows browser forward and back buttons to work correctly.
  useEffect(() => {
    if (
      props.handleUserParams &&
      authToken &&
      displayedUserAliasParam &&
      displayedUserAliasParam !== displayedUser!.alias &&
      presenterRef.current &&
      'getUser' in presenterRef.current
    ) {
      (presenterRef.current as any).getUser(authToken, displayedUser!.alias).then((toUser: any) => {
        if (toUser) {
          setDisplayedUser(toUser);
        }
      });
    }
  }, [displayedUserAliasParam]);

  // Initialize the component whenever the displayed user changes
  useEffect(() => {
    reset();
    loadMoreItems();
  }, [displayedUser]);

  const reset = async () => {
    setItems(() => []);
    presenterRef.current!.reset();
  };

  const loadMoreItems = async () => {
    presenterRef.current!.loadMoreItems(authToken!, displayedUser!.alias);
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
          <div
            key={index}
            className="row mb-3 mx-0 px-0 border rounded bg-white"
          >
            {props.renderItem(item, index, props.featureURL)}
          </div>
        ))}
      </InfiniteScroll>
    </div>
  );
};

export default ItemScroller;
