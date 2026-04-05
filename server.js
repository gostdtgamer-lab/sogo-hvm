const express = require("express");
const fs = require("fs");
const { exec } = require("child_process");

const app = express();
app.use(express.json());
app.use(express.static("public"));

let users = JSON.parse(fs.readFileSync("users.json", "utf8"));
let vps = JSON.parse(fs.readFileSync("vps.json", "utf8"));

// 🔐 LOGIN
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);

    if (!user) return res.send("Invalid");

    res.send({ status: "ok", plan: user.plan });
});

// 🆓 FREE / 💸 PAID VPS CREATE
app.post("/create", (req, res) => {
    const { user, name, cpu, ram, password } = req.body;

    const userData = users.find(u => u.username === user);

    if (!userData) return res.send("User not found");

    // FREE LIMIT
    if (userData.plan === "free") {
        cpu = 1;
        ram = 512;
    }

    const cmd = `
    virt-install \
    --name ${name} \
    --ram ${ram} \
    --vcpus ${cpu} \
    --disk size=10 \
    --os-variant ubuntu22.04 \
    --cdrom /iso/ubuntu.iso \
    --network bridge=virbr0 \
    --graphics none
    `;

    exec(cmd, (err) => {
        if (err) return res.send("Error creating VPS");

        vps.push({ name, user });
        fs.writeFileSync("vps.json", JSON.stringify(vps));

        res.send("VPS CREATED");
    });
});

// 🌐 PUBLIC IP ASSIGN
app.post("/assign-ip", (req, res) => {
    const { name, ip } = req.body;

    exec(`virsh attach-interface --domain ${name} --type bridge --source br0`, () => {
        res.send("IP Assigned: " + ip);
    });
});

// ❌ DELETE VPS
app.post("/delete", (req, res) => {
    const { name } = req.body;

    exec(`virsh destroy ${name} && virsh undefine ${name}`, () => {
        res.send("Deleted");
    });
});

// 💸 UPGRADE PLAN
app.post("/upgrade", (req, res) => {
    const { username } = req.body;

    let user = users.find(u => u.username === username);
    user.plan = "paid";

    fs.writeFileSync("users.json", JSON.stringify(users));
    res.send("Upgraded to Paid");
});

app.listen(3000, () => console.log("Solo Cloud Pro Running"));
