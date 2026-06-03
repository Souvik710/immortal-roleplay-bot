const { ActivityType, Routes } = require('discord.js');
const { REST } = require('@discordjs/rest');
const fs = require('fs');
const path = require('path');

module.exports = {
  name: 'clientReady',
  once: true,
  async execute(client) {
    console.log(`[BOT] ✅ Logged in as ${client.user.tag}`);
    console.log(`[BOT] Serving ${client.guilds.cache.size} guild(s)`);

    client.user.setPresence({
      activities: [{ name: 'Immortal Roleplay | /ticket', type: ActivityType.Watching }],
      status: 'online',
    });

    // Auto-register slash commands on startup
    const commands = [];
    const commandsPath = path.join(__dirname, '..', 'commands');
    const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));

    for (const file of commandFiles) {
      const command = require(path.join(commandsPath, file));
      if ('data' in command) commands.push(command.data.toJSON());
    }

    try {
      const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
      await rest.put(
        Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
        { body: commands }
      );
      console.log(`[COMMANDS] ✅ Auto-registered ${commands.length} slash command(s).`);
    } catch (err) {
      console.error('[COMMANDS] ❌ Failed to auto-register commands:', err.message);
    }
  },
};
