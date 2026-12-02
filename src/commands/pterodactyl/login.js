const fs = require("fs");
const path = require("path");
const axios = require("axios");
const config = require("../../../config");

class CommandLogin {
    constructor() {
        this.name = "login";
        this.description = "Membuat akun baru di Pterodactyl Panel";
        this.options = [
            {
                type: 3,
                name: "mail",
                description: "Alamat email Anda",
                required: true,
            },
            {
                type: 3,
                name: "mdp",
                description: "Kata sandi (password) Anda",
                required: true,
            },
        ];
    }

    async execute(interaction, client) {
        const mail = interaction.options.getString("mail");
        const mdp = interaction.options.getString("mdp");

        const userData = {
            username: interaction.user.id,
            email: mail,
            password: mdp,
            first_name: interaction.user.id,
            last_name: interaction.user.id,
            root_admin: false,
            language: "en",
        };

        try {
            const userResponse = await axios.post(
                `${config.ptero.link}api/application/users`,
                userData,
                {
                    headers: {
                        Authorization: `Bearer ${config.ptero.key}`,
                        "Content-Type": "application/json",
                        Accept: "application/json",
                    },
                }
            );

            const pteroUserId = userResponse.data.attributes.id;
            const dbDir = path.join("src", "db");
            const filePath = path.join(dbDir, `${interaction.user.id}.json`);

            if (!fs.existsSync(dbDir)) {
                fs.mkdirSync(dbDir, { recursive: true });
            }

            let jsonData = {};
            if (fs.existsSync(filePath)) {
                jsonData = JSON.parse(fs.readFileSync(filePath, "utf8"));
            }

            jsonData[interaction.user.id] = {
                mail,
                mdp,
                id: pteroUserId,
                apiKey: "",
            };

            fs.writeFileSync(filePath, JSON.stringify(jsonData, null, 4), "utf8");

            await interaction.reply({
                content: "Akun berhasil dibuat.",
                ephemeral: true,
            });

            if (interaction.member && config.roleclient) {
                await interaction.member.roles.add(config.roleclient);
            }
        } catch (error) {
            console.error(error.response?.data || error.message);
        }
    }
}

module.exports = CommandLogin;
