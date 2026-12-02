const fs = require("fs");
const path = require("path");
const axios = require("axios");
const request = require("request");
const config = require("../../../config");

class CommandCreateServer {
    constructor() {
        this.name = "create-server";
        this.description = "Membuat server baru di Pterodactyl Panel";
        this.options = [
            {
                type: 3,
                name: "nom",
                description: "Nama server yang akan dibuat",
                required: true,
            },
            {
                type: 3,
                name: "type",
                description: "Jenis server (Node.js atau Python)",
                required: true,
                choices: [
                    { name: "Node.js", value: "nodejs" },
                    { name: "Python", value: "python" },
                ],
            },
        ];
    }

    async getAllocations() {
        try {
            const response = await axios.get(`${config.ptero.link}api/application/nodes/1/allocations`, {
                headers: {
                    Authorization: `Bearer ${config.ptero.key}`,
                    Accept: "application/json",
                },
            });
            return response.data.data;
        } catch (error) {
            console.error(error);
            return [];
        }
    }

    async execute(interaction, client) {
        if (!interaction.member.roles.cache.has(config.roleclient)) {
            return interaction.reply({
                content: "Anda bukan klien terdaftar.",
                ephemeral: true,
            });
        }

        const filePath = path.join("src", "db", `${interaction.user.id}.json`);
        if (!fs.existsSync(filePath)) {
            return interaction.reply({
                content: "Anda harus login terlebih dahulu menggunakan perintah /login.",
                ephemeral: true,
            });
        }

        const userData = JSON.parse(fs.readFileSync(filePath, "utf8"));
        const userInfo = userData[interaction.user.id];
        console.log(userInfo.id);

        const allocations = await this.getAllocations();
        const availableAllocation = allocations.find(a => !a.attributes.assigned);

        if (!allocations || allocations.length === 0 || !availableAllocation) {
            return interaction.reply({
                content: "Tidak ada alokasi port tersedia untuk membuat server. Silakan hubungi admin.",
                ephemeral: true,
            });
        }

        const serverName = interaction.options.getString("nom");
        const serverType = interaction.options.getString("type");
        const isPython = serverType === "python";

        const eggId = config.ptero.eggs[serverType];
        const startupScript = config.ptero.startup[serverType];
        const dockerImage = config.ptero.docker_image[serverType];
        const mainFile = isPython
            ? config.ptero.environnement.PY_FILE
            : config.ptero.environnement.MAIN_FILE;
        const requirementsFile = isPython
            ? config.ptero.environnement.REQUIREMENTS_FILE
            : undefined;

        const options = {
            method: "POST",
            url: `${config.ptero.link}api/application/servers`,
            headers: {
                Authorization: `Bearer ${config.ptero.key}`,
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify({
                name: serverName,
                user: userInfo.id,
                egg: eggId,
                docker_image: dockerImage,
                startup: startupScript,
                environment: {
                    BUNGEE_VERSION: "latest",
                    SERVER_JARFILE: "server.jar",
                    STARTUP_CMD: "app.py",
                    BUILD_NUMBER: "1",
                    USER_UPLOAD: 0,
                    AUTO_UPDATE: 0,
                    PY_FILE: mainFile,
                    MAIN_FILE: mainFile,
                    REQUIREMENTS_FILE: requirementsFile,
                },
                limits: {
                    memory: 0,
                    swap: 0,
                    disk: 0,
                    io: 500,
                    cpu: 0,
                },
                feature_limits: {
                    databases: 0,
                    backups: 0,
                },
                allocation: {
                    default: availableAllocation.attributes.id,
                },
            }),
        };

        request(options, async (error, response, body) => {
            if (error) {
                console.error(error);
                return;
            }

            if (response.statusCode !== 201) {
                console.error(body);
                return;
            }

            const data = JSON.parse(body);
            await interaction.reply({
                content: `Server berhasil dibuat: ${data.attributes.name}`,
                ephemeral: true,
            });
        });
    }
}

module.exports = CommandCreateServer;
