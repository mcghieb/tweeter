import { DaoFactory } from "../src/model/dao/DaoFactory";
import { FillFollowTableDao } from "../src/model/dao/dynamodb/FillFollowTableDao";
import { FillUserTableDao } from "../src/model/dao/dynamodb/FillUserTableDao";
import { User } from "tweeter-shared";
import * as bcrypt from "bcryptjs";

// Increase the write capacities for the follow table, follow index, and user table, AND REMEMBER TO DECREASE THEM after running this script

const mainUser = {
  alias: "@daisy",
  firstName: "Daisy",
  lastName: "Duck",
  imageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNHeN50gDPYE9bEDQ38zeIzBRWUpmv30HU4jeq2OfuyhhdroxYNmQmEXdOG2BmP7BPeCGs_n6rtGe6c8H7jM-h-sqK8cIDjQ4FnTOIzf2dlw&s=10",
  password: "password"
}
const mainFollower = {
  alias: "@donald",
  firstName: "Donald",
  lastName: "Duck",
  imageUrl: "https://faculty.cs.byu.edu/~jwilkerson/cs340/tweeter/images/donald_duck.png",
  password: "password"
}

const numbUsersToCreate = 10000;
const numbFollowsToCreate = numbUsersToCreate;
const batchSize = 25;
const aliasList: string[] = Array.from(
  { length: numbUsersToCreate },
  (_, i) => mainFollower.alias + (i + 1)
);

const fillUserTableDao = new FillUserTableDao();
const fillFollowTableDao = new FillFollowTableDao();
const daoFactory: DaoFactory = DaoFactory.getInstance();
const userDao = daoFactory.createUserDao();

main();

async function main() {
  console.log("Creating users");
  console.log(`Creating ${mainUser.alias} as main user`);
  await userDao.createUser(mainUser.alias, mainUser.firstName, mainUser.lastName, mainUser.imageUrl, await bcrypt.hash("password", 10));
  await createUsers(0);

  console.log("Creating follows");
  await createFollows(0);

  console.log("Increasing the followee's followers count");
  await fillUserTableDao.increaseFollowersCount(
    mainUser.alias,
    numbUsersToCreate
  );

  console.log("Done!");
}

async function createUsers(createdUserCount: number) {
  const userList = createUserList(createdUserCount);
  await fillUserTableDao.createUsers(userList, mainFollower.password);

  createdUserCount += batchSize;

  if (createdUserCount % 1000 == 0) {
    console.log(`Created ${createdUserCount} users`);
  }

  if (createdUserCount < numbUsersToCreate) {
    await createUsers(createdUserCount);
  }
}

function createUserList(createdUserCount: number) {
  const users: User[] = [];

  // Ensure that we start at alias 1 rather than alias 0.
  const start = createdUserCount + 1;
  const limit = start + batchSize;

  for (let i = start; i < limit; ++i) {
    let user = new User(
      `${mainFollower.firstName}_${i}`,
      `${mainFollower.lastName}_${i}`,
      `${mainFollower.alias}${i}`,
      mainFollower.imageUrl
    );

    users.push(user);
  }

  return users;
}

async function createFollows(createdFollowsCount: number) {
  const followList = aliasList.slice(
    createdFollowsCount,
    createdFollowsCount + batchSize
  );

  await fillFollowTableDao.createFollows(mainUser.alias, followList);

  createdFollowsCount += batchSize;

  if (createdFollowsCount % 1000 == 0) {
    console.log(`Created ${createdFollowsCount} follows`);
  }

  if (createdFollowsCount < numbFollowsToCreate) {
    await createFollows(createdFollowsCount);
  }
}
