const {
  ChannelType,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const { QuickDB } = require('quick.db');
const discordTranscripts = require('discord-html-transcripts');
const { sendLog } = require('./logger');

const db = new QuickDB({ filePath: 'data/tickets.sqlite' });

/**
 * Opens a new ticket channel for the given user.
 */
async function openTicket(interaction, client) {
  const guild = interaction.guild;
  const member = interaction.member;
  const categoryId = process.env.TICKET_CATEGORY_ID;

  // Check if user already has an open ticket
  const existing = await db.get(`ticket_user_${member.id}`);
  if (existing) {
    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor('#ED4245')
          .setDescription(`❌ You already have an open ticket: <#${existing}>`),
      ],
      ephemeral: true,
    });
  }

  // Build permission overwrites
  const overwrites = [
    { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
    {
      id: member.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
      ],
    },
  ];

  // Give staff roles access (bot has admin, so it can always see)
  const staffRole = guild.roles.cache.find(r => r.permissions.has(PermissionFlagsBits.ManageMessages));
  if (staffRole) {
    overwrites.push({
      id: staffRole.id,
      allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
    });
  }

  let channelOptions = {
    name: `ticket-${member.user.username}`,
    type: ChannelType.GuildText,
    permissionOverwrites: overwrites,
    topic: `Support ticket for ${member.user.tag} | ID: ${member.id}`,
  };

  if (categoryId) {
    const category = guild.channels.cache.get(categoryId);
    if (category) channelOptions.parent = categoryId;
  }

  const ticketChannel = await guild.channels.create(channelOptions);

  // Store in DB
  await db.set(`ticket_user_${member.id}`, ticketChannel.id);
  await db.set(`ticket_channel_${ticketChannel.id}`, {
    userId: member.id,
    createdAt: Date.now(),
  });

  // Send welcome embed inside the ticket
  const closeButton = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('ticket_close')
      .setLabel('🔒 Close Ticket')
      .setStyle(ButtonStyle.Danger)
  );

  const welcomeEmbed = new EmbedBuilder()
    .setTitle('🎫 Immortal Roleplay — Support Ticket')
    .setDescription(
      `Welcome ${member}, a staff member will be with you shortly.\n\n` +
      `Please describe your issue in detail and be patient.\n\n` +
      `Click the button below when your issue has been resolved.`
    )
    .setColor('#5865F2')
    .setTimestamp()
    .setFooter({ text: 'Immortal Roleplay | Help Desk' });

  await ticketChannel.send({ embeds: [welcomeEmbed], components: [closeButton] });

  await interaction.reply({
    embeds: [
      new EmbedBuilder()
        .setColor('#57F287')
        .setDescription(`✅ Your ticket has been created: ${ticketChannel}`),
    ],
    ephemeral: true,
  });

  await sendLog(client, {
    title: 'Ticket Opened',
    description: `A new ticket was opened by ${member.user.tag}`,
    color: '#57F287',
    fields: [
      { name: 'User', value: `${member.user.tag} (${member.id})`, inline: true },
      { name: 'Channel', value: `${ticketChannel}`, inline: true },
    ],
    user: member.user,
  });
}

/**
 * Closes an existing ticket, generates an HTML transcript, and deletes the channel.
 */
async function closeTicket(interaction, client) {
  const channel = interaction.channel;
  const ticketData = await db.get(`ticket_channel_${channel.id}`);

  if (!ticketData) {
    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor('#ED4245')
          .setDescription('❌ This channel is not a ticket.'),
      ],
      ephemeral: true,
    });
  }

  await interaction.reply({
    embeds: [
      new EmbedBuilder()
        .setColor('#FEE75C')
        .setDescription('🔒 Closing ticket and generating transcript...'),
    ],
  });

  // Generate HTML transcript
  let transcriptAttachment = null;
  try {
    transcriptAttachment = await discordTranscripts.createTranscript(channel, {
      limit: -1,
      fileName: `transcript-${channel.name}.html`,
      poweredBy: false,
    });
  } catch (err) {
    console.error('[TICKET] Transcript generation failed:', err.message);
  }

  // Send transcript to log channel
  const logChannelId = process.env.LOG_CHANNEL_ID;
  if (logChannelId) {
    const logChannel = await client.channels.fetch(logChannelId).catch(() => null);
    if (logChannel) {
      const transcriptEmbed = new EmbedBuilder()
        .setTitle('📄 Ticket Transcript')
        .setColor('#5865F2')
        .addFields(
          { name: 'Ticket', value: channel.name, inline: true },
          { name: 'Opened By', value: `<@${ticketData.userId}>`, inline: true },
          { name: 'Closed By', value: `${interaction.user.tag}`, inline: true },
          { name: 'Opened At', value: `<t:${Math.floor(ticketData.createdAt / 1000)}:F>`, inline: false },
        )
        .setTimestamp();

      const payload = { embeds: [transcriptEmbed] };
      if (transcriptAttachment) payload.files = [transcriptAttachment];
      await logChannel.send(payload);
    }
  }

  // DM transcript to the ticket owner
  try {
    const ticketOwner = await client.users.fetch(ticketData.userId);
    const dmEmbed = new EmbedBuilder()
      .setTitle('🎫 Your Ticket Has Been Closed')
      .setDescription('Your support ticket in **Immortal Roleplay** has been closed.\nA transcript is attached below.')
      .setColor('#5865F2')
      .setTimestamp();

    const dmPayload = { embeds: [dmEmbed] };
    if (transcriptAttachment) dmPayload.files = [transcriptAttachment];
    await ticketOwner.send(dmPayload).catch(() => {});
  } catch (_) {}

  // Clean up DB
  await db.delete(`ticket_user_${ticketData.userId}`);
  await db.delete(`ticket_channel_${channel.id}`);

  await sendLog(client, {
    title: 'Ticket Closed',
    description: `Ticket **${channel.name}** was closed by ${interaction.user.tag}`,
    color: '#ED4245',
    fields: [
      { name: 'Closed By', value: `${interaction.user.tag} (${interaction.user.id})`, inline: true },
      { name: 'Ticket Owner', value: `<@${ticketData.userId}>`, inline: true },
    ],
    user: interaction.user,
  });

  // Delete channel after short delay
  setTimeout(() => channel.delete().catch(() => {}), 3000);
}

module.exports = { openTicket, closeTicket };
