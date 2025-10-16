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
    this.communicate(() => "Google registration is not implemented.")
  }

  public onClickFacebook() {
    this.communicate(() => "Facebook registration is not implemented.")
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
    this.communicate(() => "GitHub registration is not implemented.")
  }

  private communicate(getMsg: () => string) {
    this._view.displayInfoMessage(
      getMsg(),
      3000
    )
  }
}
