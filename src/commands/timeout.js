const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const { sendLog } = require('../utils/logger');

const DURATION_MAP = {
  '60':    { label: '1 Minute',  ms: 60 * 1000 },
  '300':   { label: '5 Minutes', ms: 5 * 60 * 1000 },
  '600':   { label: '10 Minutes', ms: 10 * 60 * 1000 },
  '1800':  { label: '30 Minutes', ms: 30 * 60 * 1000 },
  '3600':  { label: '1 Hour',    ms: 60 * 60 * 1000 },
  '86400': { label: '1 Day',     ms: 24 * 60 * 60 * 1000 },
  '604800':{ label: '1 Week',    ms: 7 * 24 * 60 * 60 * 1000 },
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Timeout (mute) a member for a specified duration')
    .addUserOption(opt =>
      opt.setName('user').setDescription('The user to timeout').setRequired(true)
    )
    .addStringOption(opt =>
      opt
        .setName('duration')
        .setDescription('Timeout duration')
        .setRequired(true)
        .addChoices(
          { name: '1 Minute',   value: '60' },
          { name: '5 Minutes',  value: '300' },
          { name: '10 Minutes', value: '600' },
          { name: '30 Minutes', value: '1800' },
          { name: '1 Hour',     value: '3600' },
          { name: '1 Day',      value: '86400' },
          { name: '1 Week',     value: '604800' },
        )
    )
    .addStringOption(opt =>
      opt.setName('reason').setDescription('Reason for the timeout').setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction, client) {
    const target = interaction.options.getMember('user');
    const durationKey = interaction.options.getString('duration');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';
    const duration = DURATION_MAP[durationKey];

    if (!target) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor('#ED4245').setDescription('❌ User not found in this server.')],
        ephemeral: true,
      });
    }

    if (!target.moderatable) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor('#ED4245').setDescription('❌ I cannot timeout this user. They may have a higher role than me.')],
        ephemeral: true,
      });
    }

    if (target.id === interaction.user.id) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor('#ED4245').setDescription('❌ You cannot timeout yourself.')],
        ephemeral: true,
      });
    }

    await target.timeout(duration.ms, reason);

    // DM the user
    const dmEmbed = new EmbedBuilder()
      .setTitle('⏱️ You Have Been Timed Out')
      .setDescription(`You have been timed out in **${interaction.guild.name}**.`)
      .addFields(
        { name: 'Duration', value: duration.label },
        { name: 'Reason', value: reason },
        { name: 'Timed Out By', value: interaction.user.tag }
      )
      .setColor('#FEE75C')
      .setTimestamp();

    await target.user.send({ embeds: [dmEmbed] }).catch(() => {});

    const successEmbed = new EmbedBuilder()
      .setTitle('⏱️ Member Timed Out')
      .setDescription(`Successfully timed out **${target.user.tag}**`)
      .addFields(
        { name: 'User', value: `${target.user.tag} (${target.id})`, inline: true },
        { name: 'Duration', value: duration.label, inline: true },
        { name: 'Moderator', value: `${interaction.user.tag}`, inline: true },
        { name: 'Reason', value: reason }
      )
      .setColor('#FEE75C')
      .setThumbnail(target.user.displayAvatarURL())
      .setTimestamp();

    await interaction.reply({ embeds: [successEmbed] });

    await sendLog(client, {
      title: 'Member Timed Out',
      description: `**${target.user.tag}** was timed out by **${interaction.user.tag}**`,
      color: '#FEE75C',
      fields: [
        { name: 'User', value: `${target.user.tag} (${target.id})`, inline: true },
        { name: 'Duration', value: duration.label, inline: true },
        { name: 'Moderator', value: `${interaction.user.tag} (${interaction.user.id})`, inline: true },
        { name: 'Reason', value: reason },
      ],
      user: target.user,
    });
  },
};
