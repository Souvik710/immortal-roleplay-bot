const { EmbedBuilder, InteractionType } = require('discord.js');
const { openTicket, closeTicket } = require('../utils/ticketUtils');

module.exports = {
  name: 'interactionCreate',
  once: false,
  async execute(interaction, client) {

    // ── Slash Commands ────────────────────────────────────────────────────────
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;

      try {
        await command.execute(interaction, client);
      } catch (err) {
        console.error(`[COMMAND ERROR] ${interaction.commandName}:`, err);
        const errorEmbed = new EmbedBuilder()
          .setColor('#ED4245')
          .setDescription('❌ An error occurred while executing this command.');
        const reply = { embeds: [errorEmbed], ephemeral: true };
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(reply).catch(() => {});
        } else {
          await interaction.reply(reply).catch(() => {});
        }
      }
    }

    // ── Button Interactions ───────────────────────────────────────────────────
    if (interaction.isButton()) {
      const { customId } = interaction;

      if (customId === 'ticket_open') {
        await openTicket(interaction, client);
      }

      if (customId === 'ticket_close') {
        await closeTicket(interaction, client);
      }
    }
  },
};
