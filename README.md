# discord-bot.ptero


# Directory structure:
└── denpadev-discord-bot.ptero/
    ├── README.md
    ├── config.js
    ├── index.js
    ├── package.json
    └── src/
        ├── commands/
        │   ├── pterodactyl/
        │   │   ├── apikey.js
        │   │   ├── create-server.js
        │   │   ├── del-server.js
        │   │   ├── login.js
        │   │   ├── manage.js
        │   │   └── serverlist.js
        │   └── utils/
        │       ├── avatar.js
        │       ├── help.js
        │       └── ping.js
        └── events/
            ├── interactionCreate.js
            └── ready.js
