// test_api.js
const assert = require('assert');

async function run() {
    try {
        console.log("1. Signup");
        let res = await fetch('http://localhost:8080/api/auth/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: "workspace_admin", email: "admin@test.com", password: "password123" })
        });
        if (!res.ok) {
            const txt = await res.text();
            if(!txt.includes("is already taken")) throw new Error("Signup failed: " + txt);
        }

        console.log("2. Signin");
        res = await fetch('http://localhost:8080/api/auth/signin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: "workspace_admin", password: "password123" })
        });
        if (!res.ok) throw new Error("Signin failed: " + await res.text());
        const { token, id: userId } = await res.json();
        console.log("Received Token:", token.substring(0, 15) + "...");

        console.log("3. Create Workspace");
        res = await fetch('http://localhost:8080/api/workspaces', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ name: "Engineering", description: "Tech team workspace" })
        });
        if (!res.ok) throw new Error("Create Workspace failed: " + await res.text());
        const workspace = await res.json();
        assert(workspace.name === "Engineering");
        console.log("Created workspace ID:", workspace.id);

        console.log("4. Get Workspaces");
        res = await fetch('http://localhost:8080/api/workspaces', {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error("Get Workspaces failed: " + await res.text());
        const workspaces = await res.json();
        console.log("Total user workspaces:", workspaces.length);

        console.log("5. Create Channel");
        res = await fetch(`http://localhost:8080/api/workspaces/${workspace.id}/channels`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ name: "general", description: "General discussions" })
        });
        if (!res.ok) throw new Error("Create Channel failed: " + await res.text());
        const channel = await res.json();
        assert(channel.name === "general");
        console.log("Created channel ID:", channel.id);
        
        console.log("6. Get Channels");
        res = await fetch(`http://localhost:8080/api/workspaces/${workspace.id}/channels`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error("Get Channels failed: " + await res.text());
        const channels = await res.json();
        console.log("Total channels in workspace:", channels.length);

        console.log("ALL TESTS PASSED SUCCESSFULLY!");
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

run();
