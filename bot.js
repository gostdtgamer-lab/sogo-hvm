const { Client, GatewayIntentBits } = require("discord.js");
const { exec } = require("child_process");

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.on("ready", () => {
    console.log("Bot Ready");
});

client.on("interactionCreate", async interaction => {
    if (!interaction.isCommand()) return;

    if (interaction.commandName === "createvps") {
        exec("echo Creating VPS...", () => {
            interaction.reply("VPS Created!");
        });
    }
});

client.login("YOUR_BOT_TOKEN");
