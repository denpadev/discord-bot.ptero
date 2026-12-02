const path = require("path");
const fs = require("fs");
const config = require("../../../config");

class CommandApiKey {
    constructor() {
        this.name = "apikey";
        this.description = "Mengatur API key Pterodactyl Anda";
        this.options = [
            {
                type: 3,
                name: "api",
                description: "Masukkan API key Anda",
                required: true,
            },
        ];
    }

    async execute(interaction, client) {
        if (!interaction.member.roles.cache.has(config.roleclient)) {
            return interaction.reply({
                content: "Anda bukan klien terdaftar.",
                ephemeral: true,
            });
        }

        const apiKey = interaction.options.getString("api");
        const filePath = path.join("src", "db", `${interaction.user.id}.json`);

        try {
            let jsonData = {};

            if (fs.existsSync(filePath)) {
                jsonData = JSON.parse(fs.readFileSync(filePath, "utf8"));
            }

            if (!jsonData[interaction.user.id]) {
                return interaction.reply({
                    content: "Anda harus login terlebih dahulu menggunakan perintah /login.",
                    ephemeral: true,
                });
            }

            jsonData[interaction.user.id].apiKey = apiKey;
            fs.writeFileSync(filePath, JSON.stringify(jsonData, null, 4), "utf8");

            await interaction.reply({
                content: "API key berhasil disimpan.",
                ephemeral: true,
            });
        } catch (error) {
            console.error(error);
        }
    }
}

module.exports = CommandApiKey;
