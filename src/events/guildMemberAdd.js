const { EmbedBuilder } = require('discord.js');
const { sendLog } = require('../utils/logger');

module.exports = {
  name: 'guildMemberAdd',
  once: false,
  async execute(member, client) {
    const guild = member.guild;

    // ── Auto Role (FAMILY) ────────────────────────────────────────────────────
    const autoRoleId = process.env.AUTO_ROLE_ID;
    if (autoRoleId) {
      const role = guild.roles.cache.get(autoRoleId);
      if (role) {
        await member.roles.add(role).catch(err =>
          console.error(`[AUTO ROLE] Failed to assign role: ${err.message}`)
        );
      } else {
        console.warn('[AUTO ROLE] FAMILY role not found with ID:', autoRoleId);
      }
    }

    // ── Welcome Message ───────────────────────────────────────────────────────
    const welcomeChannelId = process.env.WELCOME_CHANNEL_ID;
    if (welcomeChannelId) {
      const welcomeChannel = guild.channels.cache.get(welcomeChannelId);
      if (welcomeChannel) {
        const welcomeEmbed = new EmbedBuilder()
          .setTitle('👑 Welcome to Immortal Roleplay!')
          .setDescription(
            `Hey ${member}, welcome to **${guild.name}**! 🎉\n\n` +
            `We're thrilled to have you here. Make sure to read the rules and enjoy your stay!\n\n` +
            `You are our **${guild.memberCount.toLocaleString()}th** member!`
          )
          .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 512 }))
          .setImage('https://i.imgur.com/wSTFkRM.png')
          .setColor('#5865F2')
          .setTimestamp()
          .setFooter({ text: 'Immortal Roleplay', iconURL: guild.iconURL({ dynamic: true }) });

        await welcomeChannel.send({ content: `${member}`, embeds: [welcomeEmbed] }).catch(err =>
          console.error(`[WELCOME] Failed to send welcome message: ${err.message}`)
        );
      }
    }

    // ── Log Member Join ───────────────────────────────────────────────────────
    await sendLog(client, {
      title: 'Member Joined',
      description: `${member.user.tag} joined the server`,
      color: '#57F287',
      fields: [
        { name: 'User', value: `${member.user.tag}`, inline: true },
        { name: 'ID', value: member.id, inline: true },
        { name: 'Account Created', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true },
        { name: 'Member Count', value: `${guild.memberCount}`, inline: true },
      ],
      user: member.user,
    });
  },
};
