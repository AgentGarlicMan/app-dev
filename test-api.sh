#!/bin/bash

# Mobile Backend API Test Script
# This script tests all the endpoints

echo "🧪 Testing Mobile Backend API"
echo "================================"
echo ""

BASE_URL="http://localhost:3000"

echo "1️⃣ Testing Root Endpoint..."
curl -s $BASE_URL | json_pp
echo -e "\n"

echo "2️⃣ Testing User Registration..."
curl -s -X POST $BASE_URL/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "test_user",
    "email": "test@example.com",
    "password": "password123"
  }' | json_pp
echo -e "\n"

echo "3️⃣ Testing User Login..."
curl -s -X POST $BASE_URL/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }' | json_pp
echo -e "\n"

echo "4️⃣ Testing Get All Users..."
curl -s $BASE_URL/api/users | json_pp
echo -e "\n"

echo "5️⃣ Testing Create Post..."
curl -s -X POST $BASE_URL/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "title": "Test Post",
    "content": "This is a test post from the API test script!"
  }' | json_pp
echo -e "\n"

echo "6️⃣ Testing Get All Posts..."
curl -s $BASE_URL/api/posts | json_pp
echo -e "\n"

echo "7️⃣ Testing Like Post..."
curl -s -X POST $BASE_URL/api/posts/1/like | json_pp
echo -e "\n"

echo "✅ All tests completed!"
