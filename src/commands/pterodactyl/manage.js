const {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    EmbedBuilder,
    StringSelectMenuBuilder,
} = require("discord.js");
const axios = require("axios");
const fs = require("fs");
const path = require("path");
const config = require("../../../config");

class CommandManage {
    constructor() {
        this.name = "manage";
        this.description = "Mengelola server Pterodactyl Anda";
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
        const userId = userData[interaction.user.id].id;

        let servers = [];
        try {
            const response = await axios.get(`${config.ptero.link}api/application/users/${userId}`, {
                params: { include: "servers" },
                headers: {
                    Authorization: `Bearer ${config.ptero.key}`,
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
            });
            servers = response.data.attributes.relationships.servers.data;
        } catch (error) {
            console.error(error);
        }

        if (!servers || servers.length === 0) {
            return interaction.reply({
                content: "Anda belum memiliki server.",
                ephemeral: true,
            });
        }

        const embed = new EmbedBuilder()
            .setAuthor({
                name: interaction.user.tag,
                iconURL: interaction.user.displayAvatarURL(),
            })
            .setTitle("🪄 ▸ Daftar Server Anda")
            .setDescription(`Anda memiliki **${servers.length}** server.`)
            .setColor("White");

        const selectOptions = servers.map(server => ({
            label: server.attributes.name,
            description: `ID: ${server.attributes.identifier}`,
            value: server.attributes.identifier,
        }));

        const selectRow = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId("server-select")
                .setPlaceholder("Pilih sebuah server")
                .addOptions(selectOptions)
        );

        await interaction.reply({
            embeds: [embed],
            components: [selectRow],
            ephemeral: true,
        });

        const selectFilter = i => i.customId === "server-select" && i.user.id === interaction.user.id;
        const selectCollector = interaction.channel.createMessageComponentCollector({
            filter: selectFilter,
            time: 60000,
        });

        selectCollector.on("collect", async i => {
            const selectedServer = servers.find(
                server => server.attributes.identifier === i.values[0]
            );

            if (!selectedServer) return;

            const name = selectedServer.attributes.name || "Tidak ada";
            const eggId = selectedServer.attributes.egg;
            const id = selectedServer.attributes.identifier || "Tidak ada";
            const language =
                Object.keys(config.ptero.eggs).find(key => config.ptero.eggs[key] === eggId) ||
                "Tidak ada";

            const serverEmbed = new EmbedBuilder()
                .setAuthor({
                    name: interaction.user.tag,
                    iconURL: interaction.user.displayAvatarURL(),
                })
                .setTitle(`🖥️ ▸ Kelola Server : ${name}`)
                .addFields(
                    { name: "Nama", value: name, inline: true },
                    { name: "Bahasa", value: language, inline: true },
                    { name: "ID", value: id, inline: true }
                )
                .setColor("White");

            const actionRow = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId(`start-${id}`)
                    .setLabel("Mulai")
                    .setStyle(ButtonStyle.Success),
                new ButtonBuilder()
                    .setCustomId(`stop-${id}`)
                    .setLabel("Hentikan")
                    .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                    .setCustomId(`restart-${id}`)
                    .setLabel("Mulai Ulang")
                    .setStyle(ButtonStyle.Primary)
            );

            await i.update({
                embeds: [serverEmbed],
                components: [actionRow],
            });
        });

        const buttonFilter = i =>
            i.user.id === interaction.user.id &&
            (i.customId.startsWith("start-") ||
                i.customId.startsWith("stop-") ||
                i.customId.startsWith("restart-"));

        const buttonCollector = interaction.channel.createMessageComponentCollector({
            filter: buttonFilter,
            time: 60000,
        });

        buttonCollector.on("collect", async i => {
            const [action, serverId] = i.customId.split("-");
            const validSignals = {
                start: "start",
                stop: "stop",
                restart: "restart",
            };

            const signal = validSignals[action];
            if (!signal) {
                await i.update({
                    content: "Aksi tidak dikenali.",
                    components: [],
                });
                return;
            }

            const apiKey = userData[interaction.user.id].apiKey;
            if (!apiKey) {
                await i.update({
                    content: "Anda belum mengatur API key. Gunakan perintah /apikey terlebih dahulu.",
                    embeds: [],
                    components: [],
                });
                return;
            }

            const actionLabels = {
                start: "dijalankan",
                stop: "dihentikan",
                restart: "dimulai ulang",
            };

            try {
                await axios.post(
                    `${config.ptero.link}api/client/servers/${serverId}/power`,
                    { signal },
                    {
                        headers: {
                            Authorization: `Bearer ${apiKey}`,
                            "Content-Type": "application/json",
                            Accept: "application/json",
                        },
                    }
                );

                await i.update({
                    content: `Server berhasil ${actionLabels[action]}.`,
                    embeds: [],
                    components: [],
                });
            } catch (error) {
                console.error(error.response ? error.response.data : error);
            }
        });
    }
}

module.exports = CommandManage;
