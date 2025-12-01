import { S3ImageDao } from "./imageFile/S3ImageDao";
import { IAuthDao } from "./interfaces/IAuthDao";
import { IFeedsDao } from "./interfaces/IFeedsDao";
import { IFollowDao } from "./interfaces/IFollowDao";
import { IImageDao } from "./interfaces/IImageDao";
import { IPostDao } from "./interfaces/IPostDao";
import { IUserDao } from "./interfaces/IUserDao";

export abstract class DaoFactory {
  private static instance: DaoFactory;

  static getInstance(): DaoFactory {
    if (!DaoFactory.instance) {
      // Import here to avoid circular dependency
      const { DynamoDbDaoFactory } = require("./dynamodb/DynamoDbDaoFactory");
      // IF IMAGE FILE STORAGE IMPLEMENTATION CHANGES, CHANGE THIS LINE
      const imageDao: IImageDao = new S3ImageDao();
      // IF DB IMPLEMENTATION CHANGES, CHANGE THIS LINE
      DaoFactory.instance = new DynamoDbDaoFactory(imageDao);
    }
    return DaoFactory.instance;
  }

  // tables
  abstract createFollowDao(): IFollowDao;
  abstract createUserDao(): IUserDao;
  abstract createPostDao(): IPostDao;
  abstract createFeedsDao(): IFeedsDao;
  abstract createAuthDao(): IAuthDao;

  // file storage
  abstract createImageDao(): IImageDao;
}
