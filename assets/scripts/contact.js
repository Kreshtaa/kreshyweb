const form = document.getElementById("contact-form");
const submitBtn = document.getElementById("submit-btn");
const nameInput = form.elements.name;
const emailInput = form.elements.email;
const subjectInput = form.elements.subject;
const topicInput = form.elements.topic;
const messageInput = form.elements.message;

const dismissBtn = document.getElementById("error-dismiss-btn");
const errorBanner = document.getElementById("error-banner");
const errorBannerMessage = document.getElementById("error-banner-message");

function bannerDismissHandler() {
    toggleErrorBanner(false);
}

/* the value of 'isVisible' passed to this function must be a boolean true or false */
function toggleErrorBanner(isVisible, message = "") {
    if (isVisible) {
        errorBanner.hidden = false;
        /* Clearing the existing textContent makes screen readers announce the change in theory. Have not tested this. */
        errorBannerMessage.textContent = "";
        errorBannerMessage.textContent = message;
    } else {
        errorBanner.hidden = true;
    }
}

/* Holds the ID of the pending reset-to-idle timer so it can be canceled if needed (if a new message is sent before the timer expires) */
let resetTimer = null;
function resetFormState() {
    setFormState("idle");
}

/* To be perfectly honest this function doesn't have that important of a job. Mainly just handles the button states than anything else. */
function setFormState(state) {
    clearTimeout(resetTimer);
    switch (state) {
        case "idle":
            submitBtn.disabled = false;
            submitBtn.textContent = "Send Message";
            break;
        case "sending":
            submitBtn.disabled = true;
            submitBtn.textContent = "Sending...";
            toggleErrorBanner(false);
            break;
        case "success":
            submitBtn.disabled = false;
            submitBtn.textContent = "Sent!";
            form.reset();
            toggleErrorBanner(false);
            resetTimer = setTimeout(resetFormState, 3000);
            break;
        case "error":
            submitBtn.disabled = false;
            submitBtn.textContent = "Try Again";
            break;
        default:
            console.warn(`Unknown form state: ${state}`);
    } 
}

function normalizeLine(text) {
    /* The replace method regex replaces any length of whitespace into one space. */
    return text.normalize("NFC").trim().replace(/\s+/g, " ");
}

function normalizeMessage(text) {
    /* First replace unifies Windows style line breaks, second collapses spaces and tabs but NOT newlines, last one collapses multiple blank lines into one */
    return text.normalize("NFC").trim().replace(/\r\n/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n");
}

function isBlank(text) {
    return text === "";
}

function isBotMessage() {
    return subjectInput.value !== "" || topicInput.value !== "General inquiry";
}

function fakeSendSuccess() {
    setFormState("success");
}

function clearCustomValidity(event) {
    event.target.setCustomValidity("");
}

function checkBlankField(event) {
    const field = event.target;
    if (field.value.trim() === "") {
        field.setCustomValidity("Please enter something other than spaces.");
    }
}

/* Personal note: first time doing this so I hope to god this ends up working as intended. */
async function sendMessage(data) {
    const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
        const error = new Error(`Send failed with status ${response.status}`);
        error.status = response.status;
        throw error;
    }
}

async function handleSubmit(event) {
    event.preventDefault();
    if (isBotMessage()) {
        setFormState("sending");
        setTimeout(fakeSendSuccess, 5000);
        return;
    }

    const data = {
        name: normalizeLine(nameInput.value),
        email: normalizeLine(emailInput.value),
        subject: subjectInput.value,
        topic: topicInput.value,
        message: normalizeMessage(messageInput.value),
    };

    if (isBlank(data.name)) {
        nameInput.setCustomValidity("Please enter your name.");
    }
    if (isBlank(data.message)) {
        messageInput.setCustomValidity("Please enter your message.");
    }
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    setFormState("sending");
    try {
        await sendMessage(data);
        setFormState("success");
    } catch (error) {
        setFormState("error");
        if (error.status === 400) {
            toggleErrorBanner(true, "Your message did not meet the criteria. Please check your inputs.");
        } else {
            toggleErrorBanner(true, "Your message could not be sent. Please try again.");
        }
    }
}

form.addEventListener("submit", handleSubmit);

nameInput.addEventListener("input", clearCustomValidity);
messageInput.addEventListener("input", clearCustomValidity);
nameInput.addEventListener("change", checkBlankField);
messageInput.addEventListener("change", checkBlankField);

dismissBtn.addEventListener("click", bannerDismissHandler);