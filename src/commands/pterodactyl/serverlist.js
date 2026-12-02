const {
    ActionRowBuilder,
    EmbedBuilder,
    StringSelectMenuBuilder,
} = require("discord.js");
const axios = require("axios");
const fs = require("fs");
const path = require("path");
const config = require("../../../config");

class CommandServeurList {
    constructor() {
        this.name = "serverlist";
        this.description = "Menampilkan semua daftar server Pterodactyl Anda";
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

        const row = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId("server-select")
                .setPlaceholder("Pilih sebuah server")
                .addOptions(selectOptions)
        );

        await interaction.reply({
            embeds: [embed],
            components: [row],
            ephemeral: true,
        });

        const filter = i => i.customId === "server-select" && i.user.id === interaction.user.id;
        const collector = interaction.channel.createMessageComponentCollector({
            filter,
            time: 60000,
        });

        collector.on("collect", async i => {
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

            console.log({ name, language, id });

            const serverEmbed = new EmbedBuilder()
                .setAuthor({
                    name: interaction.user.tag,
                    iconURL: interaction.user.displayAvatarURL(),
                })
                .setTitle(`🖥️ ▸ Informasi Server : ${name}`)
                .addFields(
                    { name: "Nama", value: name, inline: true },
                    { name: "Bahasa", value: language, inline: true },
                    { name: "ID", value: id, inline: true }
                )
                .setColor("White");

            await i.update({
                embeds: [serverEmbed],
                components: [row],
            });
        });
    }
}

module.exports = CommandServeurList;
