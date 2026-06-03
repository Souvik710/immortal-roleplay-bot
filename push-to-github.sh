#!/bin/bash
# Immortal Roleplay Bot — Push to GitHub
# Run this in the Shell tab: bash push-to-github.sh

set -e

REPO_URL="https://Souvik710:${GITHUB_TOKEN}@github.com/Souvik710/immortal-roleplay-bot.git"

echo "[1/4] Setting git identity..."
git config user.email "bot@immortalroleplay.com"
git config user.name "Immortal Roleplay"

echo "[2/4] Adding GitHub remote..."
git remote remove origin 2>/dev/null || true
git remote add origin "$REPO_URL"

echo "[3/4] Staging all files..."
git add .
git status

echo "[4/4] Pushing to GitHub..."
git push -u origin main --force

echo ""
echo "✅ Successfully pushed to https://github.com/Souvik710/immortal-roleplay-bot"
