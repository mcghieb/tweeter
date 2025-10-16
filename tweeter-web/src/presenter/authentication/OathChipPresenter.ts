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
    this.communicate(() => "Twitter registration is not implemented.")
  }

  public onClickLinkedIn() {
    this.communicate(() => "LinkedIn registration is not implemented.")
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
