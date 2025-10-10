import "./App.css";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import Login from "./components/authentication/login/Login";
import Register from "./components/authentication/register/Register";
import MainLayout from "./components/mainLayout/MainLayout";
import Toaster from "./components/toaster/Toaster";
import UserItemScroller from "./components/mainLayout/UserItemScroller";
import StatusItemScroller from "./components/mainLayout/StatusItemScroller";
import { useUserContext } from "./components/user/userInfo/UserInfoHooks";
import { PostItemView } from "./presenter/mainLayout/PostItemPresenter";
import {
  RegisterPresenter,
  RegisterView,
} from "./presenter/authentication/RegisterPresenter";
import { LoginView, LoginPresenter } from "./presenter/authentication/LoginPresenter";
import { UserItemView } from "./presenter/mainLayout/UserItemPresenter";
import { FeedItemPresenter } from "./presenter/post/postItem/FeedItemPresenter";
import { StoryItemPresenter } from "./presenter/post/postItem/StoryItemPresenter";
import { FolloweePresenter } from "./presenter/user/userItem/FolloweePresenter";
import { FollowerPresenter } from "./presenter/user/userItem/FollowerPresenter";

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

  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route
          index
          element={<Navigate to={`/feed/${displayedUser!.alias}`} />}
        />
        <Route
          key={`feed-${displayedUser?.alias}`}
          path="feed/:displayedUser"
          element={
            <StatusItemScroller
              featureDescription="feed"
              featureURL="/feed"
              presenterFactory={(view: PostItemView) =>
                new FeedItemPresenter(view)
              }
            />
          }
        />
        <Route
          key={`story-${displayedUser?.alias}`}
          path="story/:displayedUser"
          element={
            <StatusItemScroller
              featureDescription="story"
              featureURL="/story"
              presenterFactory={(view: PostItemView) =>
                new StoryItemPresenter(view)
              }
            />
          }
        />
        <Route
          path="followees/:displayedUser"
          element={
            <UserItemScroller
              key={`followees-${displayedUser?.alias}`}
              featureURL="/followees"
              presenterFactory={(view: UserItemView) =>
                new FolloweePresenter(view)
              }
            />
          }
        />
        <Route
          path="followers/:displayedUser"
          element={
            <UserItemScroller
              key={`followers-${displayedUser?.alias}`}
              featureURL="/followers"
              presenterFactory={(view: UserItemView) =>
                new FollowerPresenter(view)
              }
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
