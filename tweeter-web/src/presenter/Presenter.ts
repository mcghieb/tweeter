export interface View {
  displayErrorMessage: (message: string) => void;
}

export interface MessageView extends View {
  displayInfoMessage(message: string, duration: number): string
  deleteMessage(messageID: string): void
}

export abstract class Presenter<V extends View> {
  private _view: V;

  protected constructor(view: V) {
    this._view = view;
  }

  public get view(): V {
    return this._view
  }

  public async doFailureReportingOperation(operation: () => Promise<void>, operationDescription: string, finalOp?: () => void) {
    try {
      await operation();
    } catch (error) {
      this._view.displayErrorMessage(
        `Failed to ${operationDescription} because of exception: ${error}`
      );
    } finally {
      if (finalOp) {
        finalOp()
      }
    }
  }
}
