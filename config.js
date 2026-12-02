module.exports = {
    uhq: "What",
    token: "",
    color: "#cc00ff",
    owners: ["", ""],
    roleclient: "",

    pterodactyl: {
        link: "",
        key: "",
        startup: {
            nodejs: "",
            python: "",
        },
        docker_image: {
            nodejs: "",
            python: "",
        },
        eggs: {
            nodejs: 0,
            python: 0,
        },
        environnement: {
            PY_FILE: "app.py",
            MAIN_FILE: "index.js",
            REQUIREMENTS_FILE: "requirements.txt",
        },
        limits: {
            memory: 0,
            swap: 0,
            disk: 0,
            io: 500,
            cpu: 0,
        },
    },
};
