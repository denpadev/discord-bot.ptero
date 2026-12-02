const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "interactionCreate",

    async execute(interaction, client) {
        if (interaction.isChatInputCommand()) {
            const command = client.commands.get(interaction.commandName);
            if (!command) return;

            try {
                await command.execute(interaction, client);
            } catch (error) {
                console.error(error);
                const errorMessage = {
                    content: "Terjadi kesalahan saat menjalankan perintah ini.",
                    ephemeral: true,
                };

                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp(errorMessage);
                } else {
                    await interaction.reply(errorMessage);
                }
            }
            return;
        }

        if (interaction.isStringSelectMenu() && interaction.customId === "help_select") {
            const selectedCommand = client.commands.get(interaction.values[0]);
            if (!selectedCommand) return;

            const commandEmbed = new EmbedBuilder()
                .setTitle(`🪄 ▸ Perintah: ${selectedCommand.name}`)
                .setDescription(
                    `Nama: **${selectedCommand.name}**\nDeskripsi: **${selectedCommand.description || "Tidak ada deskripsi"}**`
                )
                .setColor("White");

            await interaction.update({ embeds: [commandEmbed] });
        }
    },
};
