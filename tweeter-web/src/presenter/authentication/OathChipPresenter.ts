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

  public onClickProvider(provider: string) {
    this.communicate(() => `${provider} registration is not implemented.`)
  }

  private communicate(getMsg: () => string) {
    this._view.displayInfoMessage(
      getMsg(),
      3000
    )
  }
}
