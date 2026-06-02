# Immortal Roleplay Bot — Setup Guide

## 1. Configure Environment Variables

Copy `.env.example` to `.env` and fill in all values:

```
TOKEN            → Your Discord Bot Token (Discord Developer Portal)
CLIENT_ID        → Your Bot's Application/Client ID
GUILD_ID         → Your Server (Guild) ID

WELCOME_CHANNEL_ID   → ID of the channel to send welcome messages
LOG_CHANNEL_ID       → ID of the #imrp-log channel
TICKET_CATEGORY_ID   → ID of the "HELP DESK" category

AUTO_ROLE_ID     → ID of the "FAMILY" role
```

## 2. Discord Developer Portal Setup

1. Go to https://discord.com/developers/applications
2. Create a new application → name it "Immortal Roleplay"
3. Navigate to **Bot** → Create Bot → copy the TOKEN
4. Under **Privileged Gateway Intents**, enable:
   - Server Members Intent ✅
   - Message Content Intent ✅
5. Navigate to **OAuth2 → URL Generator**
   - Scopes: `bot`, `applications.commands`
   - Bot Permissions: `Administrator`
6. Copy the generated URL and invite the bot to your server

## 3. Server Setup

Create these in your Discord server:

| Name            | Type     | Purpose                        |
|----------------|----------|--------------------------------|
| `#imrp-log`     | Channel  | Bot logs channel               |
| `#welcome`      | Channel  | Welcome messages               |
| `HELP DESK`     | Category | Ticket channels go here        |
| `FAMILY`        | Role     | Auto-assigned on member join   |

## 4. Start the Bot

In Replit, simply press **Run**. The bot will:
- Install dependencies automatically
- Register slash commands automatically on startup
- Connect to Discord

## 5. Ticket Panel

Once the bot is online, use:
```
/ticket panel
```
in any channel to post the ticket panel embed.

## Commands

| Command               | Permission       | Description                        |
|----------------------|------------------|------------------------------------|
| `/ticket panel`      | Manage Guild     | Post ticket panel in current channel |
| `/ban`               | Ban Members      | Ban a user with optional reason     |
| `/kick`              | Kick Members     | Kick a user with optional reason    |
| `/timeout`           | Moderate Members | Timeout a user for set duration     |
