import { ChangeEvent } from "react";
import { Buffer } from "buffer";
import { AuthenticationPresenter, AuthenticationView } from "../AuthenticationPresenter";

export interface RegisterView extends AuthenticationView {
  setImageUrl: React.Dispatch<React.SetStateAction<string>>;
}

export class RegisterPresenter extends AuthenticationPresenter<RegisterView> {
  private _firstName?: string;
  private _lastName?: string;
  private _imageUrl?: string;
  private _imageFileExtension?: string;
  private _userImageBytes?: Uint8Array;

  public constructor(view: RegisterView) {
    super(view)
    this.register = this.register.bind(this);
  }

  public set firstName(value: string) {
    this._firstName = value;
  }

  public set lastName(value: string) {
    this._lastName = value;
  }

  private set imageFileExtension(value: string) {
    this._imageFileExtension = value;
  }

  // TODO: possibly refactor component to match the LoginPresenter more...
  // abstract this in the AuthenticationPresenter
  public isFormComplete() {
    return !!(
      this._firstName ||
      this._lastName ||
      this.alias ||
      this.password ||
      this._imageUrl ||
      this._imageFileExtension
    );
  }

  public keydown(event: React.KeyboardEvent) {
    if (event.key == "Enter" && this.isFormComplete()) {
      this.register();
    }
  }

  public handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    this.handleImageFile(file);
  }

  private handleImageFile(file: File | undefined) {
    if (file) {
      this.view.setImageUrl(URL.createObjectURL(file));

      const reader = new FileReader();
      reader.onload = (event: ProgressEvent<FileReader>) => {
        const imageStringBase64 = event.target?.result as string;

        // Remove unnecessary file metadata from the start of the string.
        const imageStringBase64BufferContents =
          imageStringBase64.split("base64,")[1];

        const bytes: Uint8Array = Buffer.from(
          imageStringBase64BufferContents,
          "base64"
        );

        this._userImageBytes = bytes;
      };
      reader.readAsDataURL(file);

      // Set image file extension (and move to a separate method)
      const fileExtension = this.getFileExtension(file);
      if (fileExtension) {
        this.imageFileExtension = fileExtension;
      }
    } else {
      this.view.setImageUrl("");
      this._userImageBytes = new Uint8Array();
    }
  }

  private getFileExtension(file: File): string | undefined {
    return file.name.split(".").pop();
  }

  public async register(): Promise<void> {
    this.doFailureReportingOperation(async () => {
      this.view.setLoading(true);
      if (this.isFormComplete()) {
        const [user, authToken] = await this.userService.register(
          this._firstName!,
          this._lastName!,
          this.alias!,
          this.password!,
          this._userImageBytes!,
          this._imageFileExtension!
        );

        this.view.navigateTo(`/feed/${user.alias}`);
        this.view.updateUserSession(user, authToken, this.rememberMe);
      }
    }, 'register user', () => {
      this.view.setLoading(false);
    });
  }
}
