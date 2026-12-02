const { ActivityType } = require("discord.js");

module.exports = {
    name: "ready",
    once: true,

    async execute(client) {
        console.log(`${client.user.tag} telah berhasil online`);

        client.user.setActivity("🏯", { type: ActivityType.Competing });
        client.user.setStatus("dnd");
    },
};
