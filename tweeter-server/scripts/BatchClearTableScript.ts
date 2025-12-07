import { clearTable, TableDetails } from "./ClearDynamoTable";


const tables: TableDetails[] = [
  { name: "follows", pk: "followerAlias", sk: "followeeAlias" },
  { name: "users", pk: "alias" },
  { name: "feeds", pk: "receiverAlias", sk: "timestamp" },
  { name: "posts", pk: "authorAlias", sk: "timestamp" },
  { name: "auth", pk: "token" }
]

main();

async function main() {
  for (const table of tables) {
    console.log(`Deleting all items from ${table.name}`);
    clearTable(table)
  }
}
