class CommandPing {
    constructor() {
        this.name = "ping";
        this.description = "Menampilkan latensi (ping) bot";
    }

    async execute(interaction, client) {
        await interaction.reply(`ping: \`${client.ws.ping}\``);
    }
}

module.exports = CommandPing;
