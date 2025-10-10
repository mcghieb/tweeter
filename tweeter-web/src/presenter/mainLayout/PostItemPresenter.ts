import { AuthToken, Status } from "tweeter-shared";

export const PAGE_SIZE = 10;

export interface PostItemView {
  addItems: (newItems: Status[]) => void;
  displayErrorMessage: (message: string) => void;
}

export abstract class PostItemPresenter {
  private _view: PostItemView;
  private _hasMoreItems = true;
  private _lastItem: Status | null = null;

  constructor(view: PostItemView) {
    this._view = view;
  }

  public get view() {
    return this._view;
  }

  public get hasMoreItems() {
    return this._hasMoreItems;
  }

  protected set hasMoreItems(value: boolean) {
    this._hasMoreItems = value;
  }

  protected get lastItem() {
    return this._lastItem;
  }

  protected set lastItem(value: Status | null) {
    this._lastItem = value;
  }

  public reset() {
    this.hasMoreItems = true;
    this._lastItem = null;
  }

  public abstract loadMoreItems(authToken: AuthToken, userAlias: string): void;
}
