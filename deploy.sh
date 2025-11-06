#!/bin/bash
set -e  # Exit if any command fails

# 1. Install backend dependencies
echo "Installing backend dependencies..."
cd backend
npm install

# 2. Install frontend dependencies
echo "Installing frontend dependencies..."
cd ../frontend
npm install

# 3. Build frontend
echo "Building frontend..."
npm run build

# 4. Move frontend build to backend
echo "Moving frontend build to backend..."
rm -rf ../backend/dist
mv dist ../backend/

# 5. Start backend with PM2
cd ../backend
if ! command -v pm2 &> /dev/null; then
  echo "PM2 not found. Installing globally..."
  npm install -g pm2
fi

# Stop old process if exists
pm2 delete "simple-app" 2>/dev/null || true

# Start backend
echo "Starting backend with PM2..."
pm2 start npm --name "simple-app" -- run start

# Save PM2 process list
pm2 save

echo " Deployment complete!"
echo "Frontend is served via backend’s dist folder"
