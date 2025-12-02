#!/bin/bash

API="https://vyxff1ihh9.execute-api.us-east-2.amazonaws.com/prod"

# Login all users
echo "Logging in users..."
BRAD_TOKEN=$(curl -s -X POST "$API/user/login" -H "Content-Type: application/json" -d '{"alias":"@brad","password":"brad"}' | jq -r '.authToken.token')
AMY_TOKEN=$(curl -s -X POST "$API/user/login" -H "Content-Type: application/json" -d '{"alias":"@amy","password":"amy"}' | jq -r '.authToken.token')
STEVE_TOKEN=$(curl -s -X POST "$API/user/login" -H "Content-Type: application/json" -d '{"alias":"@steve","password":"steve"}' | jq -r '.authToken.token')
BINGO_TOKEN=$(curl -s -X POST "$API/user/login" -H "Content-Type: application/json" -d '{"alias":"@bingo","password":"bingo"}' | jq -r '.authToken.token')

# Create 8 posts for each user
echo "Creating posts for Brad..."
for i in {1..8}; do
  TS=$(($(date +%s)000 + i))
  curl -s -X POST "$API/status/post" -H "Content-Type: application/json" -d "{\"token\":\"$BRAD_TOKEN\",\"newStatus\":{\"post\":\"Brad's post number $i\",\"user\":{\"firstName\":\"brad\",\"lastName\":\"brad\",\"alias\":\"@brad\",\"imageUrl\":\"https://mcghieb-cs340-tweeter-images.s3.us-east-2.amazonaws.com/@brad.png\"},\"timestamp\":$TS,\"segments\":[]}}" > /dev/null
  echo "Brad post $i created"
done

echo "Creating posts for Amy..."
for i in {1..8}; do
  TS=$(($(date +%s)000 + i + 100))
  curl -s -X POST "$API/status/post" -H "Content-Type: application/json" -d "{\"token\":\"$AMY_TOKEN\",\"newStatus\":{\"post\":\"Amy's post number $i\",\"user\":{\"firstName\":\"amy\",\"lastName\":\"amy\",\"alias\":\"@amy\",\"imageUrl\":\"https://mcghieb-cs340-tweeter-images.s3.us-east-2.amazonaws.com/@amy.png\"},\"timestamp\":$TS,\"segments\":[]}}" > /dev/null
  echo "Amy post $i created"
done

echo "Creating posts for Steve..."
for i in {1..8}; do
  TS=$(($(date +%s)000 + i + 200))
  curl -s -X POST "$API/status/post" -H "Content-Type: application/json" -d "{\"token\":\"$STEVE_TOKEN\",\"newStatus\":{\"post\":\"Steve's post number $i\",\"user\":{\"firstName\":\"steve\",\"lastName\":\"steve\",\"alias\":\"@steve\",\"imageUrl\":\"https://mcghieb-cs340-tweeter-images.s3.us-east-2.amazonaws.com/@steve.png\"},\"timestamp\":$TS,\"segments\":[]}}" > /dev/null
  echo "Steve post $i created"
done

echo "Creating posts for Bingo..."
for i in {1..8}; do
  TS=$(($(date +%s)000 + i + 300))
  curl -s -X POST "$API/status/post" -H "Content-Type: application/json" -d "{\"token\":\"$BINGO_TOKEN\",\"newStatus\":{\"post\":\"Bingo's post number $i\",\"user\":{\"firstName\":\"bingo\",\"lastName\":\"bingo\",\"alias\":\"@bingo\",\"imageUrl\":\"https://mcghieb-cs340-tweeter-images.s3.us-east-2.amazonaws.com/@bingo.png\"},\"timestamp\":$TS,\"segments\":[]}}" > /dev/null
  echo "Bingo post $i created"
done

# Set up follows: Brad follows Amy and Steve, Amy follows Steve and Bingo, Steve follows Bingo
echo "Setting up follows..."
curl -s -X POST "$API/follow/follower/add" -H "Content-Type: application/json" -d "{\"token\":\"$BRAD_TOKEN\",\"targetUser\":{\"firstName\":\"amy\",\"lastName\":\"amy\",\"alias\":\"@amy\",\"imageUrl\":\"https://mcghieb-cs340-tweeter-images.s3.us-east-2.amazonaws.com/@amy.png\"}}" > /dev/null
echo "Brad now follows Amy"

curl -s -X POST "$API/follow/follower/add" -H "Content-Type: application/json" -d "{\"token\":\"$BRAD_TOKEN\",\"targetUser\":{\"firstName\":\"steve\",\"lastName\":\"steve\",\"alias\":\"@steve\",\"imageUrl\":\"https://mcghieb-cs340-tweeter-images.s3.us-east-2.amazonaws.com/@steve.png\"}}" > /dev/null
echo "Brad now follows Steve"

curl -s -X POST "$API/follow/follower/add" -H "Content-Type: application/json" -d "{\"token\":\"$AMY_TOKEN\",\"targetUser\":{\"firstName\":\"steve\",\"lastName\":\"steve\",\"alias\":\"@steve\",\"imageUrl\":\"https://mcghieb-cs340-tweeter-images.s3.us-east-2.amazonaws.com/@steve.png\"}}" > /dev/null
echo "Amy now follows Steve"

curl -s -X POST "$API/follow/follower/add" -H "Content-Type: application/json" -d "{\"token\":\"$AMY_TOKEN\",\"targetUser\":{\"firstName\":\"bingo\",\"lastName\":\"bingo\",\"alias\":\"@bingo\",\"imageUrl\":\"https://mcghieb-cs340-tweeter-images.s3.us-east-2.amazonaws.com/@bingo.png\"}}" > /dev/null
echo "Amy now follows Bingo"

curl -s -X POST "$API/follow/follower/add" -H "Content-Type: application/json" -d "{\"token\":\"$STEVE_TOKEN\",\"targetUser\":{\"firstName\":\"bingo\",\"lastName\":\"bingo\",\"alias\":\"@bingo\",\"imageUrl\":\"https://mcghieb-cs340-tweeter-images.s3.us-east-2.amazonaws.com/@bingo.png\"}}" > /dev/null
echo "Steve now follows Bingo"

# Logout all users
echo "Logging out all users..."
curl -s -X POST "$API/user/logout" -H "Content-Type: application/json" -d "{\"token\":\"$BRAD_TOKEN\"}" > /dev/null
echo "Brad logged out"

curl -s -X POST "$API/user/logout" -H "Content-Type: application/json" -d "{\"token\":\"$AMY_TOKEN\"}" > /dev/null
echo "Amy logged out"

curl -s -X POST "$API/user/logout" -H "Content-Type: application/json" -d "{\"token\":\"$STEVE_TOKEN\"}" > /dev/null
echo "Steve logged out"

curl -s -X POST "$API/user/logout" -H "Content-Type: application/json" -d "{\"token\":\"$BINGO_TOKEN\"}" > /dev/null
echo "Bingo logged out"

echo "Done!"
