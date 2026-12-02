const {
    ActionRowBuilder,
    EmbedBuilder,
    StringSelectMenuBuilder,
} = require("discord.js");

class CommandHelp {
    constructor() {
        this.name = "help";
        this.description = "Menampilkan daftar perintah";
    }

    async execute(interaction, client) {
        const commandOptions = client.commands.map(cmd => ({
            label: cmd.name,
            value: cmd.name,
            description: cmd.description || "Tidak ada deskripsi",
        }));

        const selectMenu = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId("help_select")
                .setPlaceholder("Pilih sebuah perintah...")
                .addOptions(commandOptions)
        );

        const embed = new EmbedBuilder()
            .setAuthor({
                name: interaction.user.tag,
                iconURL: interaction.user.displayAvatarURL(),
            })
            .setTitle("🪄 ▸ Daftar Perintah")
            .setDescription(`Terdapat **${client.commands.size}** perintah.`)
            .setColor("White");

        await interaction.reply({
            embeds: [embed],
            components: [selectMenu],
            ephemeral: true,
        });
    }
}

module.exports = CommandHelp;
