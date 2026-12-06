/*
    This script is not meant to be a client-side script, nor is it called in any of the HTML files.
    It exists purely to make building the worker more tolerable compared to writing it live on
    the Cloudflare Workers dashboard, where the code will later live.

    No secrets are published in this copy, only the validation logic is exposed, which from a safety standpoint
    is more of a bot risk than a critical vulnerability. I have accepted that tradeoff for transparency,
    reproducibility, and ease of maintenance.
*/

export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);

        if (url.pathname !== "/api/contact") {
            return new Response("Not found", { status: 404 });
        }

        if (request.method !== "POST") {
            return new Response("Method not allowed", {
                status: 405,
                headers: { "Allow": "POST" },
            });
        }
        
        return handleContact(request, env);
    },
};

// sets a size limit for the request body to reject oversized request bodies before they take up memory and/or processing power.
const MAX_BODY_LENGTH = 5000;

async function parseBody(request) {
    const declaredLength = Number(request.headers.get("Content-Length"));
    if (declaredLength > MAX_BODY_LENGTH) return null;

    let raw;
    try {
        raw = await request.text();
    } catch {
        return null;
    }

    if (raw.length > MAX_BODY_LENGTH) return null;
    
    let body;
    
    try {
        body = JSON.parse(raw);
    } catch {
        return null;
    } 

    if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
    
    return body;
}

function badResponse() {
    return new Response("Bad request", { status: 400 });
}

function okResponse() {
    return new Response("OK", { status: 200 });
} 

function isBotMessage(body) {
    return body.subject !== "" || body.topic !== "General inquiry";
}

function sleep(ms) {
    return new Promise(function waitForTimer(resolve) {
        setTimeout(resolve, ms);
    });
}

async function handleBotMessage() {
    await sleep(5000);
    return okResponse();
}

function hasStringFields(body) {
    return typeof body.name === "string" && typeof body.email === "string" && typeof body.message === "string";
}

function normalizeLine(text) {
    // The replace method regex replaces any length of whitespace into one space.
    return text.normalize("NFC").trim().replace(/\s+/g, " ");
}

function normalizeMessage(text) {
    // First replace unifies Windows style line breaks, second collapses spaces and tabs but NOT newlines, last one collapses multiple blank lines into one
    return text.normalize("NFC").trim().replace(/\r\n/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n");
}

function isBlank(text) {
    if (text === "") return true;
    return false;
}

function isValidMessage(data) {
    if (isBlank(data.name) || isBlank(data.email) || isBlank(data.message)) return false;
    if (data.name.length > 100 || data.email.length > 254 || data.message.length > 1000) return false;
    // The regex loosely checks for a general email shape with no spaces: characters + '@' + characters + '.' + characters
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return false;
    return true;
}

/* This function was going to be used but I decided to go the plaintext email route instead so I no longer need it. But you never know so I'll keep it here for future reference.
function escapeHtml(text) {
    // 'g' flag in the regex is to replace every instance of the character. '&' has to be first to avoid escaping the new '&lt;' type encoding
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}*/

async function sendEmail(data, env) {
    const payload = {
        from: "KRESHY.COM <automail@kreshy.com>",
        to: ["kresh@kreshy.com"],
        reply_to: data.email,
        subject: `New message from ${data.name}`,
        text: `Name: ${data.name}\nEmail: ${data.email}\n\n${data.message}`,
    };

    const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        console.error(`Resend request failed with status ${response.status}`);
        throw new Error("Email send failed");
    }
}

// This is the main orchestrator function; all the other little ones are called from here. The various helpers are defined above.
async function handleContact(request, env) {
    const body = await parseBody(request);
    if (body === null) return badResponse();
    if (isBotMessage(body)) return handleBotMessage();
    if (!hasStringFields(body)) return badResponse();
    const data = {
        name: normalizeLine(body.name),
        email: normalizeLine(body.email),
        message: normalizeMessage(body.message)
    };
    if (!isValidMessage(data)) return badResponse();

    try {
        await sendEmail(data, env);
    } catch {
        return new Response("Internal server error", { status: 500 });
    }

    return okResponse();
}