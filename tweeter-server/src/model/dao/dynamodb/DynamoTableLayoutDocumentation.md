Required Tables:

1. follows - Store follows data
	-  Partition key: followerAlias (string)
	-  Sort key: followeeAlias (string)
  -  Global Index: follow_index
      -  Partition key: followeeAlias (string)
      -  Sort key: followerAlias (string)
	-  Attributes: firstName, lastName, password_hash, imageUrl, followerCount, followeeCount
2. users - Store user account data
	-  Partition key: alias (string)
	-  Attributes: firstName, lastName, passwordHash, imageUrl, followerCount, followeeCount
3. posts (or stories) - Store user posts
	-  Partition key: author_alias (string)
	-  Sort key: timestamp (number)
	-  Attributes: post, timestamp
	-  For creating a user's post and querying said posts
4. feeds - Pre-computed feeds (critical requirement!)
	-  Partition key: receiverAlias (string) - the user whose feed this is
	-  Sort key: timestamp 
	-  Attributes: authorAlias, post,
  -  Global Index: author_index
      - Partition key: authorAlias,
      - Sort key: timestamp,
	-  This stores all posts that should appear in each user's feed
5. auth - Session management
	-  Partition key: token (string)
	-  Attributes: alias, timestamp (for expiration)
