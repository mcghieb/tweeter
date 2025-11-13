import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Status, User } from "tweeter-shared";
import "./App.css";
import Login from "./components/authentication/login/Login";
import Register from "./components/authentication/register/Register";
import MainLayout from "./components/mainLayout/MainLayout";
import Toaster from "./components/toaster/Toaster";
import { useUserContext } from "./components/user/userInfo/UserInfoHooks";
import { LoginPresenter, LoginView } from "./presenter/authentication/LoginPresenter";
import { RegisterPresenter, RegisterView } from "./presenter/authentication/RegisterPresenter";
import { PagedItemView } from "./presenter/PagedItemPresenter";
import { FeedPresenter } from "./presenter/post/postItem/FeedPresenter";
import { StoryPresenter } from "./presenter/post/postItem/StoryPresenter";
import { FolloweePresenter } from "./presenter/user/userItem/FolloweePresenter";
import { FollowerPresenter } from "./presenter/user/userItem/FollowerPresenter";
import ItemScroller from "./components/mainLayout/ItemScroller";
import Item from "./components/statusItem/Item";
import UserItem from "./components/user/userItem/UserItem";

const App = () => {
  const { currentUser, authToken } = useUserContext();

  const isAuthenticated = (): boolean => {
    return !!currentUser && !!authToken;
  };

  return (
    <div>
      <Toaster position="top-right" />
      <BrowserRouter>
        {isAuthenticated() ? (
          <AuthenticatedRoutes />
        ) : (
          <UnauthenticatedRoutes />
        )}
      </BrowserRouter>
    </div>
  );
};

const AuthenticatedRoutes = () => {
  const { displayedUser } = useUserContext();
  const renderItem = (status: Status, index: number, featurePath: string) => (
    <Item
      status={status}
      index={index}
      featurePath={featurePath}
    />
  )

  const renderUserItem = (user: User, index: number, featurePath: string) => (
    <UserItem
      user={user}
      featurePath={featurePath}
    />
  )

  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route
          index
          element={<Navigate to={`/feed/${displayedUser!.alias}`} />}
        />
        <Route
          path="feed/:displayedUser"
          element={
            <ItemScroller
              key={`feed-${displayedUser?.alias}`}
              featureURL="/feed"
              handleUserParams={false}
              presenterFactory={(view: PagedItemView<Status>) => new FeedPresenter(view)}
              renderItem={renderItem}
            />
          }
        />
        <Route
          path="story/:displayedUser"
          element={
            <ItemScroller
              key={`story-${displayedUser?.alias}`}
              featureURL="/story"
              handleUserParams={false}
              presenterFactory={(view: PagedItemView<Status>) => new StoryPresenter(view)}
              renderItem={renderItem}
            />
          }
        />
        <Route
          path="followees/:displayedUser"
          element={
            <ItemScroller
              key={`followees-${displayedUser?.alias}`}
              featureURL="/followees"
              handleUserParams={true}
              presenterFactory={(view: PagedItemView<User>) =>
                new FolloweePresenter(view)
              }
              renderItem={renderUserItem}
            />
          }
        />
        <Route
          path="followers/:displayedUser"
          element={
            <ItemScroller
              key={`followers-${displayedUser?.alias}`}
              featureURL="/followers"
              handleUserParams={true}
              presenterFactory={(view: PagedItemView<User>) =>
                new FollowerPresenter(view)
              }
              renderItem={renderUserItem}
            />
          }
        />
        <Route path="logout" element={<Navigate to="/login" />} />
        <Route
          path="*"
          element={<Navigate to={`/feed/${displayedUser!.alias}`} />}
        />
      </Route>
    </Routes>
  );
};

const UnauthenticatedRoutes = () => {
  const location = useLocation();
  const loginPresenterFactory = (view: LoginView) => new LoginPresenter(view);
  const registerPresenterFactory = (view: RegisterView) =>
    new RegisterPresenter(view);

  return (
    <Routes>
      <Route
        path="/login"
        element={<Login presenterFactory={loginPresenterFactory} />}
      />
      <Route
        path="/register"
        element={<Register presenterFactory={registerPresenterFactory} />}
      />
      <Route
        path="*"
        element={
          <Login
            presenterFactory={loginPresenterFactory}
            originalUrl={location.pathname}
          />
        }
      />
    </Routes>
  );
};

export default App;
