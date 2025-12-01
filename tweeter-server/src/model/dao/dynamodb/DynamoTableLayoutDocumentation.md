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
3. statuses (or stories) - Store user posts
	-  Partition key: author_alias (string)
	-  Sort key: timestamp (number)
	-  Attributes: post, timestamp
	-  For querying a user's story (their posts)
4. feeds - Pre-computed feeds (critical requirement!)
	-  Partition key: receiver_alias (string) - the user whose feed this is
	-  Sort key: timestamp (number)
	-  Attributes: author_alias, post, timestamp
	-  This stores all posts that should appear in each user's feed
	-  This is mentioned explicitly: "Your design should pre-compute the contents of every user's feed and store it in the database"
5. auth - Session management
	-  Partition key: token (string)
	-  Attributes: alias, timestamp (for expiration)
