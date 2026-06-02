const { EmbedBuilder } = require('discord.js');

/**
 * Sends a log embed to the configured imrp-log channel.
 * @param {import('discord.js').Client} client
 * @param {object} options
 * @param {string} options.title
 * @param {string} options.description
 * @param {string} [options.color]  - hex colour string, default #5865F2
 * @param {import('discord.js').EmbedField[]} [options.fields]
 * @param {import('discord.js').User} [options.user]
 */
async function sendLog(client, { title, description, color = '#5865F2', fields = [], user }) {
  try {
    const logChannelId = process.env.LOG_CHANNEL_ID;
    if (!logChannelId) return;

    const channel = await client.channels.fetch(logChannelId).catch(() => null);
    if (!channel) return;

    const embed = new EmbedBuilder()
      .setTitle(`📋 ${title}`)
      .setDescription(description)
      .setColor(color)
      .setTimestamp();

    if (fields.length) embed.addFields(fields);
    if (user) embed.setFooter({ text: `User ID: ${user.id}`, iconURL: user.displayAvatarURL() });

    await channel.send({ embeds: [embed] });
  } catch (err) {
    console.error('[LOGGER] Failed to send log:', err.message);
  }
}

module.exports = { sendLog };
