const { Client, Collection, GatewayIntentBits } = require("discord.js");
const fs = require("fs");
const path = require("path");
const config = require("./config");

const client = new Client({
    intents: Object.values(GatewayIntentBits),
});

client.color = config.color;
client.commands = new Collection();
client.events = new Collection();

const loadCommands = () => {
    const commandsDir = path.join(__dirname, "src", "commands");
    const commandFolders = fs.readdirSync(commandsDir);

    for (const folder of commandFolders) {
        const folderPath = path.join(commandsDir, folder);
        const commandFiles = fs.readdirSync(folderPath).filter(file => file.endsWith(".js"));

        console.log("Commandes:");

        for (const file of commandFiles) {
            const CommandClass = require(path.join(folderPath, file));
            const commandInstance = new CommandClass();

            client.commands.set(commandInstance.name, commandInstance);
            console.log(`${commandInstance.name} chargé`);
        }
    }
};

const loadEvents = () => {
    const eventsDir = path.join(__dirname, "src", "events");
    const eventFiles = fs.readdirSync(eventsDir).filter(file => file.endsWith(".js"));

    console.log("Events: ");

    for (const file of eventFiles) {
        const event = require(path.join(eventsDir, file));

        if (event.once) {
            client.once(event.name, (...args) => event.execute(...args, client));
        } else {
            client.on(event.name, (...args) => event.execute(...args, client));
        }

        console.log(`${event.name} chargé`);
    }
};

loadCommands();
loadEvents();

client.once("ready", async () => {
    const slashCommandsData = Array.from(client.commands.values()).map(({ execute, ...data }) => data);
    await client.application.commands.set(slashCommandsData);
});

client.login(config.token);
