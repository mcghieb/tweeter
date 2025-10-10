import { User, AuthToken } from "tweeter-shared";
import { UserService } from "../model.service/UserService";
import { ChangeEvent } from "react";
import { Buffer } from "buffer";

export interface RegisterView {
  setIsLoading(enable: boolean): void;
  displayErrorMessage(message: string): void;
  navigateToFeed(userAlias: string): void;
  updateUserInfo(user: User, authToken: AuthToken, rememberMe: boolean): void;
  setImageUrl: React.Dispatch<React.SetStateAction<string>>;
}

export class RegisterPresenter {
  private _userService: UserService;
  private _view: RegisterView;
  private _firstName?: string;
  private _lastName?: string;
  private _alias?: string;
  private _password?: string;
  private _imageUrl?: string;
  private _imageFileExtension?: string;
  private _rememberMe: boolean = false;
  private _userImageBytes?: Uint8Array<ArrayBufferLike>;

  public constructor(view: RegisterView) {
    this._userService = new UserService();
    this._view = view;

    this.register = this.register.bind(this)
  }

  public set firstName(value: string) {
    this._firstName = value;
  }

  public set lastName(value: string) {
    this._lastName = value;
  }

  public set alias(value: string) {
    this._alias = value;
  }

  public set password(value: string) {
    this._password = value;
  }

  public set rememberMe(value: boolean) {
    this._rememberMe = value;
  }

  private set userImageBytes(bytes: Uint8Array<ArrayBufferLike>) {
    this._userImageBytes = bytes;
  }

  private set imageFileExtension(value: string) {
    this._imageFileExtension = value;
  }

  public isFormComplete() {
    return !!(
      this._firstName ||
      this._lastName ||
      this._alias ||
      this._password ||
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
      this._view.setImageUrl(URL.createObjectURL(file));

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

        this.userImageBytes = bytes;
      };
      reader.readAsDataURL(file);

      // Set image file extension (and move to a separate method)
      const fileExtension = this.getFileExtension(file);
      if (fileExtension) {
        this.imageFileExtension = fileExtension;
      }
    } else {
      this._view.setImageUrl("");
      this.userImageBytes = new Uint8Array();
    }
  }

  private getFileExtension(file: File): string | undefined {
    return file.name.split(".").pop();
  }

  public async register(): Promise<void> {
    try {
      this._view.setIsLoading(true);
      if (this.isFormComplete()) {
        const [user, authToken] = await this._userService.register(
          this._firstName!,
          this._lastName!,
          this._alias!,
          this._password!,
          this._userImageBytes!,
          this._imageFileExtension!
        );

        this._view.navigateToFeed(user.alias);
        this._view.updateUserInfo(user, authToken, this._rememberMe);
      }
    } catch (error) {
      this._view.displayErrorMessage(
        `Failed to register user because of exception: ${error}`
      );
    } finally {
      this._view.setIsLoading(false);
    }
  }
}
