const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const { sendLog } = require('../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member from the server')
    .addUserOption(opt =>
      opt.setName('user').setDescription('The user to kick').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('reason').setDescription('Reason for the kick').setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

  async execute(interaction, client) {
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';

    if (!target) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor('#ED4245').setDescription('❌ User not found in this server.')],
        ephemeral: true,
      });
    }

    if (!target.kickable) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor('#ED4245').setDescription('❌ I cannot kick this user. They may have a higher role than me.')],
        ephemeral: true,
      });
    }

    if (target.id === interaction.user.id) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor('#ED4245').setDescription('❌ You cannot kick yourself.')],
        ephemeral: true,
      });
    }

    // DM the user before kicking
    const dmEmbed = new EmbedBuilder()
      .setTitle('👟 You Have Been Kicked')
      .setDescription(`You have been kicked from **${interaction.guild.name}**.`)
      .addFields(
        { name: 'Reason', value: reason },
        { name: 'Kicked By', value: interaction.user.tag }
      )
      .setColor('#FEE75C')
      .setTimestamp();

    await target.user.send({ embeds: [dmEmbed] }).catch(() => {});

    await target.kick(reason);

    const successEmbed = new EmbedBuilder()
      .setTitle('👟 Member Kicked')
      .setDescription(`Successfully kicked **${target.user.tag}**`)
      .addFields(
        { name: 'User', value: `${target.user.tag} (${target.id})`, inline: true },
        { name: 'Moderator', value: `${interaction.user.tag}`, inline: true },
        { name: 'Reason', value: reason }
      )
      .setColor('#FEE75C')
      .setThumbnail(target.user.displayAvatarURL())
      .setTimestamp();

    await interaction.reply({ embeds: [successEmbed] });

    await sendLog(client, {
      title: 'Member Kicked',
      description: `**${target.user.tag}** was kicked by **${interaction.user.tag}**`,
      color: '#FEE75C',
      fields: [
        { name: 'Kicked User', value: `${target.user.tag} (${target.id})`, inline: true },
        { name: 'Moderator', value: `${interaction.user.tag} (${interaction.user.id})`, inline: true },
        { name: 'Reason', value: reason },
      ],
      user: target.user,
    });
  },
};
