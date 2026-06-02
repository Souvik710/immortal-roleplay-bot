const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const { sendLog } = require('../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a member from the server')
    .addUserOption(opt =>
      opt.setName('user').setDescription('The user to ban').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('reason').setDescription('Reason for the ban').setRequired(false)
    )
    .addIntegerOption(opt =>
      opt
        .setName('delete_messages')
        .setDescription('Number of days of messages to delete (0–7)')
        .setMinValue(0)
        .setMaxValue(7)
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  async execute(interaction, client) {
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';
    const deleteMessageSeconds = (interaction.options.getInteger('delete_messages') ?? 0) * 86400;

    if (!target) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor('#ED4245').setDescription('❌ User not found in this server.')],
        ephemeral: true,
      });
    }

    if (!target.bannable) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor('#ED4245').setDescription('❌ I cannot ban this user. They may have a higher role than me.')],
        ephemeral: true,
      });
    }

    if (target.id === interaction.user.id) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor('#ED4245').setDescription('❌ You cannot ban yourself.')],
        ephemeral: true,
      });
    }

    // DM the user before banning
    const dmEmbed = new EmbedBuilder()
      .setTitle('🔨 You Have Been Banned')
      .setDescription(`You have been banned from **${interaction.guild.name}**.`)
      .addFields(
        { name: 'Reason', value: reason },
        { name: 'Banned By', value: interaction.user.tag }
      )
      .setColor('#ED4245')
      .setTimestamp();

    await target.user.send({ embeds: [dmEmbed] }).catch(() => {});

    await target.ban({ reason, deleteMessageSeconds });

    const successEmbed = new EmbedBuilder()
      .setTitle('🔨 Member Banned')
      .setDescription(`Successfully banned **${target.user.tag}**`)
      .addFields(
        { name: 'User', value: `${target.user.tag} (${target.id})`, inline: true },
        { name: 'Moderator', value: `${interaction.user.tag}`, inline: true },
        { name: 'Reason', value: reason }
      )
      .setColor('#ED4245')
      .setThumbnail(target.user.displayAvatarURL())
      .setTimestamp();

    await interaction.reply({ embeds: [successEmbed] });

    await sendLog(client, {
      title: 'Member Banned',
      description: `**${target.user.tag}** was banned by **${interaction.user.tag}**`,
      color: '#ED4245',
      fields: [
        { name: 'Banned User', value: `${target.user.tag} (${target.id})`, inline: true },
        { name: 'Moderator', value: `${interaction.user.tag} (${interaction.user.id})`, inline: true },
        { name: 'Reason', value: reason },
      ],
      user: target.user,
    });
  },
};
