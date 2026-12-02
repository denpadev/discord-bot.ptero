const { EmbedBuilder } = require("discord.js");

class CommandAvatar {
    constructor() {
        this.name = "avatar";
        this.description = "Menampilkan avatar pengguna yang dipilih atau avatar Anda sendiri.";
        this.options = [
            {
                type: 6,
                name: "user",
                description: "Pengguna yang ingin ditampilkan avatarnya",
                required: false,
            },
        ];
    }

    async execute(interaction, client) {
        const user = interaction.options.getUser("user") || interaction.user;
        const avatarURL = user.displayAvatarURL({ size: 4096, dynamic: true });

        const embed = new EmbedBuilder()
            .setAuthor({
                name: user.tag,
                iconURL: user.displayAvatarURL(),
            })
            .setImage(avatarURL)
            .setTimestamp()
            .setFooter({
                text: interaction.user.username,
                iconURL: "https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/webp/discord.webp",
            });

        await interaction.reply({ embeds: [embed] });
    }
}

module.exports = CommandAvatar;
