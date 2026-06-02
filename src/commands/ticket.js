const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits,
} = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Ticket management commands')
    .addSubcommand(sub =>
      sub
        .setName('panel')
        .setDescription('Send the ticket panel to this channel')
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction, client) {
    const { options, channel } = interaction;
    const sub = options.getSubcommand();

    if (sub === 'panel') {
      const panelEmbed = new EmbedBuilder()
        .setTitle('🎫 Immortal Roleplay — Support Tickets')
        .setDescription(
          '**Need help? Open a support ticket!**\n\n' +
          '> 📋 Describe your issue clearly\n' +
          '> 👮 A staff member will assist you shortly\n' +
          '> 🔒 Only you and staff can see your ticket\n\n' +
          'Click the button below to open a ticket.'
        )
        .setColor('#5865F2')
        .setImage('https://i.imgur.com/wSTFkRM.png')
        .setFooter({ text: 'Immortal Roleplay | Help Desk', iconURL: interaction.guild.iconURL({ dynamic: true }) })
        .setTimestamp();

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('ticket_open')
          .setLabel('📩 Open a Ticket')
          .setStyle(ButtonStyle.Primary)
      );

      await channel.send({ embeds: [panelEmbed], components: [row] });

      await interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor('#57F287')
            .setDescription('✅ Ticket panel sent successfully.'),
        ],
        ephemeral: true,
      });
    }
  },
};
