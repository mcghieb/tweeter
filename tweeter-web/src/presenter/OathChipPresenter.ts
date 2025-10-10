export interface OathChipView {
    displayInfoMessage: (
        message: string,
        duration: number,
        bootstrapClasses?: string | undefined
    ) => void;
}

export class OathChipPresenter {
  private _view: OathChipView;

  constructor(view: OathChipView) {
    this._view = view;
  }

  public onClickGoogle() {
    this._view.displayInfoMessage(
      "Google registration is not implemented.",
      3000,
    );
  }

  public onClickFacebook() {
    this._view.displayInfoMessage(
      "Facebook registration is not implemented.",
      3000,
    );
  }

  public onClickTwitter() {
    this._view.displayInfoMessage(
      "Twitter registration is not implemented.",
      3000,
    );
  }

  public onClickLinkedIn() {
    this._view.displayInfoMessage(
      "LinkedIn registration is not implemented.",
      3000,
    );
  }

  public onClickGitHub() {
    this._view.displayInfoMessage(
      "GitHub registration is not implemented.",
      3000,
    );
  }
}
