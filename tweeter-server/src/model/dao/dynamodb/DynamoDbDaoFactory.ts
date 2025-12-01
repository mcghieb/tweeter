import { DaoFactory } from "../DaoFactory";
import { IAuthDao } from "../interfaces/IAuthDao";
import { IFeedsDao } from "../interfaces/IFeedsDao";
import { IFollowDao } from "../interfaces/IFollowDao";
import { IImageDao } from "../interfaces/IImageDao";
import { IPostDao } from "../interfaces/IPostDao";
import { IUserDao } from "../interfaces/IUserDao";
import { DynamoDbAuthDao } from "./DynamoDbAuthDao";
import { DynamoDbFeedsDao } from "./DynamoDbFeedsDao";
import { DynamoDbFollowDao } from "./DynamoDbFollowDao";
import { DynamoDbPostDao } from "./DynamoDbPostDao";
import { DynamoDbUserDao } from "./DynamoDbUserDao";

export class DynamoDbDaoFactory extends DaoFactory {
  private _imageDao: IImageDao;

  constructor(imageDao: IImageDao) {
    super();
    this._imageDao = imageDao;
  }

  createFollowDao(): IFollowDao {
    return new DynamoDbFollowDao();
  }

  createUserDao(): IUserDao {
    return new DynamoDbUserDao();
  }

  createPostDao(): IPostDao {
    return new DynamoDbPostDao();
  }

  createFeedsDao(): IFeedsDao {
    return new DynamoDbFeedsDao();
  }

  createAuthDao(): IAuthDao {
    return new DynamoDbAuthDao();
  }

  createImageDao(): IImageDao {
    return this._imageDao;
  }
}
