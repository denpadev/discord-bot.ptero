const axios = require("axios");
const config = require("../../../config");

class CommandDelServer {
    constructor() {
        this.name = "del-server";
        this.description = "Menghapus server dari Pterodactyl Panel";
        this.options = [
            {
                type: 10,
                name: "id",
                description: "ID server yang akan dihapus",
                required: true,
            },
        ];
    }

    async execute(interaction, client) {
        if (!config.owners.includes(interaction.user.id)) {
            return;
        }

        const serverId = interaction.options.getNumber("id");

        try {
            const response = await axios.delete(
                `${config.ptero.link}api/application/servers/${serverId}`,
                {
                    headers: {
                        Authorization: `Bearer ${config.ptero.key}`,
                        "Content-Type": "application/json",
                        Accept: "application/json",
                    },
                }
            );

            if (response.status === 204) {
                await interaction.reply({
                    content: "Server berhasil dihapus.",
                    ephemeral: true,
                });
            } else {
                await interaction.reply({
                    content: "ID server tidak valid.",
                    ephemeral: true,
                });
            }
        } catch (error) {
            await interaction.reply({
                content: "ID server tidak valid.",
                ephemeral: true,
            });
        }
    }
}

module.exports = CommandDelServer;
