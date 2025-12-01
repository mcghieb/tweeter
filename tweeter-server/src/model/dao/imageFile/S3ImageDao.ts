import { PutObjectCommand, PutObjectCommandInput, S3Client } from "@aws-sdk/client-s3";
import { IImageDao } from "../interfaces/IImageDao";

export class S3ImageDao implements IImageDao {
  private readonly _bucketName = "mcghieb-cs340-tweeter-images";
  private readonly _client: S3Client;
  private readonly _region = "us-east-2";

  constructor() {
    this._client = new S3Client({ region: this._region })
  }

  public async uploadImage(filename: string, fileData: Buffer): Promise<string> {
    let extension = filename.split('.').pop()
    if (extension === "jpg") {
      extension = "jpeg"
    }

    const contentType = `image/${extension}`
    const params: PutObjectCommandInput = {
      Bucket: this._bucketName,
      Key: filename,
      Body: fileData,
      ContentType: contentType
    }

    await this._client.send(new PutObjectCommand(params))

    return `https://${this._bucketName}.s3.${this._region}.amazonaws.com/${filename}`
  }
}
