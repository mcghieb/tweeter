export interface IImageDao {
  uploadImage(fileName: string, fileData: Buffer): Promise<string>;
}
