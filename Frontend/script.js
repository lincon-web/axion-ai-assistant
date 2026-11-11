// ==========================================
// AXION AI PERSONAL ASSISTANT
// FRONTEND VERSION 1.0
// ==========================================

const API_URL = "https://axion-ai-backend-xitn.onrender.com";


// ==========================================
// AXION NOTIFICATION ENGINE
// ==========================================

function axionConfirm({
    title = "Confirm Action",
    message = "Are you sure you want to continue?",
    confirmText = "Confirm",
    cancelText = "Cancel",
    icon = "✦",
    danger = false
} = {}) {

    return new Promise((resolve) => {

        const overlay = document.getElementById("axion-dialog-overlay");
        const dialogTitle = document.getElementById("axion-dialog-title");
        const dialogMessage = document.getElementById("axion-dialog-message");
        const dialogIcon = document.getElementById("axion-dialog-icon");
        const confirmBtn = document.getElementById("axion-dialog-confirm");
        const cancelBtn = document.getElementById("axion-dialog-cancel");

        if (!overlay || !confirmBtn || !cancelBtn) {
            resolve(window.confirm(message));
            return;
        }

        dialogTitle.textContent = title;
        dialogMessage.textContent = message;
        dialogIcon.textContent = icon;

        confirmBtn.textContent = confirmText;
        cancelBtn.textContent = cancelText;

        confirmBtn.classList.toggle("danger", danger);

        overlay.classList.add("active");
        overlay.setAttribute("aria-hidden", "false");

        let finished = false;

        function closeDialog(result) {

            if (finished) return;
            finished = true;

            overlay.classList.remove("active");
            overlay.setAttribute("aria-hidden", "true");

            confirmBtn.removeEventListener("click", handleConfirm);
            cancelBtn.removeEventListener("click", handleCancel);
            overlay.removeEventListener("click", handleBackdrop);
            document.removeEventListener("keydown", handleEscape);

            confirmBtn.classList.remove("danger");

            resolve(result);
        }

        function handleConfirm() {
            closeDialog(true);
        }

        function handleCancel() {
            closeDialog(false);
        }

        function handleBackdrop(event) {
            if (event.target === overlay) {
                closeDialog(false);
            }
        }

        function handleEscape(event) {
            if (event.key === "Escape") {
                closeDialog(false);
            }
        }

        confirmBtn.addEventListener("click", handleConfirm);
        cancelBtn.addEventListener("click", handleCancel);
        overlay.addEventListener("click", handleBackdrop);
        document.addEventListener("keydown", handleEscape);

        confirmBtn.focus();

    });
}

// ==========================================
// AXION CUSTOM INPUT DIALOG
// ==========================================

function axionInput({
    title = "Enter Details",
    message = "Please enter a value.",
    placeholder = "Enter here...",
    defaultValue = "",
    confirmText = "Save Changes",
    cancelText = "Cancel",
    maxLength = 255
} = {}) {
    return new Promise((resolve) => {
        const overlay = document.getElementById("axion-input-overlay");
        const inputTitle = document.getElementById("axion-input-title");
        const inputMessage = document.getElementById("axion-input-message");
        const inputField = document.getElementById("axion-input-field");
        const confirmBtn = document.getElementById("axion-input-submit");
        const cancelBtn = document.getElementById("axion-input-cancel");

        if (!overlay || !inputField || !confirmBtn || !cancelBtn) {
            resolve(window.prompt(message, defaultValue));
            return;
        }

        inputTitle.textContent = title;
        inputMessage.textContent = message;
        inputField.placeholder = placeholder;
        inputField.value = defaultValue;
        inputField.maxLength = maxLength;
        confirmBtn.textContent = confirmText;
        cancelBtn.textContent = cancelText;

        overlay.classList.add("active");
        overlay.setAttribute("aria-hidden", "false");

        let finished = false;

        function closeDialog(result) {
            if (finished) return;

            finished = true;

            overlay.classList.remove("active");
            overlay.setAttribute("aria-hidden", "true");

            confirmBtn.removeEventListener("click", handleConfirm);
            cancelBtn.removeEventListener("click", handleCancel);
            overlay.removeEventListener("click", handleBackdrop);
            document.removeEventListener("keydown", handleEscape);
            inputField.removeEventListener("keydown", handleEnter);

            resolve(result);
        }

        function handleConfirm() {
            closeDialog(inputField.value);
        }

        function handleCancel() {
            closeDialog(null);
        }

        function handleBackdrop(event) {
            if (event.target === overlay) {
                closeDialog(null);
            }
        }

        function handleEscape(event) {
            if (event.key === "Escape") {
                closeDialog(null);
            }
        }

        function handleEnter(event) {
            if (event.key === "Enter") {
                event.preventDefault();
                handleConfirm();
            }
        }

        confirmBtn.addEventListener("click", handleConfirm);
        cancelBtn.addEventListener("click", handleCancel);
        overlay.addEventListener("click", handleBackdrop);
        document.addEventListener("keydown", handleEscape);
        inputField.addEventListener("keydown", handleEnter);

        inputField.focus();
        inputField.select();
    });
}


// ==========================================
// AXION TOAST NOTIFICATIONS
// ==========================================

function axionToast(
    message,
    type = "info",
    title = ""
) {

    const container = document.getElementById("axion-toast-container");

    if (!container) return;

    const icons = {
        success: "✓",
        error: "✕",
        warning: "⚠",
        info: "✦"
    };

    const titles = {
        success: "Success",
        error: "Something went wrong",
        warning: "Attention",
        info: "AXION"
    };

    const toast = document.createElement("div");
    toast.className = `axion-toast ${type}`;

    const icon = document.createElement("span");
    icon.className = "axion-toast-icon";
    icon.textContent = icons[type] || icons.info;

    const content = document.createElement("div");
    content.className = "axion-toast-content";

    const heading = document.createElement("div");
    heading.className = "axion-toast-title";
    heading.textContent = title || titles[type] || "AXION";

    const description = document.createElement("div");
    description.className = "axion-toast-message";
    description.textContent = message;

    const closeBtn = document.createElement("button");
    closeBtn.className = "axion-toast-close";
    closeBtn.type = "button";
    closeBtn.textContent = "×";
    closeBtn.setAttribute("aria-label", "Dismiss notification");

    content.append(heading, description);
    toast.append(icon, content, closeBtn);

    container.appendChild(toast);

    let dismissed = false;

    function dismissToast() {
        if (dismissed) return;
        dismissed = true;

        clearTimeout(timer);

        toast.style.animation = "axion-toast-out 0.25s ease forwards";

        setTimeout(() => toast.remove(), 250);
    }

    closeBtn.addEventListener("click", dismissToast);

    const timer = setTimeout(dismissToast, 4000);

}

// ==========================================
// AXION UNIVERSAL CLIPBOARD ENGINE
// ==========================================

async function axionCopyText(text) {

    // Modern clipboard API
    try {

        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        }

    } catch (error) {
        console.warn("Modern clipboard unavailable. Trying fallback.");
    }

    // Fallback clipboard method
    let textarea;

    try {

        textarea = document.createElement("textarea");
        textarea.value = text;

        textarea.setAttribute("readonly", "");

        textarea.style.position = "fixed";
        textarea.style.top = "0";
        textarea.style.left = "0";
        textarea.style.opacity = "0";

        document.body.appendChild(textarea);

        textarea.focus();
        textarea.select();
        textarea.setSelectionRange(0, textarea.value.length);

        const successful = document.execCommand("copy");

        if (!successful) {
            throw new Error("Clipboard copy failed.");
        }

        return true;

    } catch (error) {

        console.error("AXION CLIPBOARD ERROR:", error);
        return false;

    } finally {

        if (textarea) {
            textarea.remove();
        }

    }

}


// ==========================================
// AXION ACCOUNT-SPECIFIC STORAGE
// ==========================================

function getAccountStorageKey(key) {

    let user = {};

    try {
        user = JSON.parse(
            localStorage.getItem("axion-auth-user") || "{}"
        );
    } catch (error) {
        console.error("Could not identify account:", error);
    }

    // Temporary storage when nobody is signed in
    if (!user.id) {
        return `axion-guest-${key}`;
    }

    const accountKey = `axion-user-${user.id}-${key}`;

    // Migrate existing data to the first account accessing it
    const existingData = localStorage.getItem(key);

    if (
        localStorage.getItem(accountKey) === null &&
        existingData !== null
    ) {
        localStorage.setItem(accountKey, existingData);
        localStorage.removeItem(key);
    }

    return accountKey;
}

const chatArea = document.getElementById("chat-area");
const mainContent = document.querySelector(".main-content");
const messageInput = document.getElementById("message-input");

function setChatLayout(hasMessages) {
    mainContent.classList.toggle("has-messages", hasMessages);
    mainContent.classList.toggle("is-empty", !hasMessages);
}

// ==========================================
// AXION MARKDOWN RENDERER
// ==========================================

function renderMarkdown(content) {

    const safeHTML = DOMPurify.sanitize(
        marked.parse(content)
    );

    const template = document.createElement("template");
    template.innerHTML = safeHTML;

    // Wrap tables to allow horizontal scrolling
    template.content.querySelectorAll("table").forEach(table => {

        const wrapper = document.createElement("div");
        wrapper.className = "table-wrapper";

        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);

    });

    return template.innerHTML;
}

// Start with the input centred
setChatLayout(false);



const sendBtn = document.getElementById("send-btn");
const newChatBtn = document.getElementById("new-chat");
const welcomeScreen = document.getElementById("welcome-screen");

let sessionId = sessionStorage.getItem(getAccountStorageKey("axion_session_id")) || null;

let isLoading = false;

// ==========================================
// AXION OFFLINE MESSAGE PROTECTION
// ==========================================

function getDraftStorageKey() {
    return getAccountStorageKey("axion-offline-draft");
}

// Save message locally
function saveOfflineDraft(message) {

    localStorage.setItem(
        getDraftStorageKey(),
        message
    );

}

// Restore saved message
function restoreOfflineDraft() {

    const savedDraft = localStorage.getItem(
getDraftStorageKey()
    );

    if (savedDraft && messageInput) {

        messageInput.value = savedDraft;

        messageInput.style.height = "auto";

        messageInput.style.height =
            `${messageInput.scrollHeight}px`;

    }

}


// ==========================================
// SESSION MANAGEMENT
// ==========================================
function createNewSession() {

    sessionId = null;

    sessionStorage.removeItem(getAccountStorageKey("axion_session_id"));

    chatArea.innerHTML = "";

    chatArea.appendChild(welcomeScreen);

    welcomeScreen.style.display = "block";

    

    renderConversationList();

    messageInput.focus();

}


// ==========================================
// DISPLAY CHAT MESSAGES + ACTION TOOLBARS
// ==========================================

function addMessage(role, content) {

    const messageContainer = document.createElement("div");
    messageContainer.classList.add("message", role);

    messageContainer.dataset.messageRole = role;
    messageContainer.dataset.messageContent = content;

    // MESSAGE AVATAR
    const avatar = document.createElement("div");
    avatar.classList.add("message-avatar");

    if (role === "user") {

        const authUser = JSON.parse(
            localStorage.getItem(AUTH_USER_KEY) || "{}"
        );

        const accountName = authUser.name || "You";

        const initials = accountName
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part.charAt(0).toUpperCase())
            .join("");

        avatar.textContent = initials || "U";

    } else {

        avatar.textContent = "✦";

    }

    // MESSAGE CONTENT
    const messageContent = document.createElement("div");
    messageContent.classList.add("message-content");

    const sender = document.createElement("span");
    sender.classList.add("message-sender");
    sender.textContent = role === "user" ? "You" : "AXION";

    const messageText = document.createElement("div");
    messageText.classList.add("message-body");

    if (role === "assistant") {

        messageText.innerHTML = renderMarkdown(content);

    } else {

        messageText.textContent = content;

    }

    messageContent.appendChild(sender);
    messageContent.appendChild(messageText);

    // ==========================================
    // MESSAGE ACTION TOOLBAR
    // ==========================================

    const messageActions = document.createElement("div");
    messageActions.classList.add("message-actions");

    const actions = role === "user"
        ? [
            { action: "copy", label: "Copy", icon: "copy" },
            { action: "edit", label: "Edit", icon: "pencil" }
        ]
        : [
            { action: "copy", label: "Copy", icon: "copy" },
            { action: "like", label: "Good response", icon: "thumb-up" },
            { action: "dislike", label: "Bad response", icon: "thumb-down" },
            { action: "share", label: "Share", icon: "share" },
            { action: "retry", label: "Try again", icon: "retry" }
        ];

    

const actionIcons = {

    copy: `
        <svg viewBox="0 0 24 24" fill="none">
            <rect x="8" y="8" width="13" height="13" rx="2"
                stroke="currentColor" stroke-width="1.7"/>
            <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"
                stroke="currentColor" stroke-width="1.7"/>
        </svg>
    `,

    pencil: `
        <svg viewBox="0 0 24 24" fill="none">
            <path d="m15 5 4 4M4 20l4-.8L19 8a2.8 2.8 0 0 0-4-4L4 15l-.8 5Z"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
    `,

    "thumb-up": `
        <svg viewBox="0 0 24 24" fill="none">
            <path d="M7 10v11H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3Zm0 0 5-8c2 0 3 2 2 4l-1 4h6a2 2 0 0 1 2 2l-2 7a2 2 0 0 1-2 2H7"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
    `,

    "thumb-down": `
        <svg viewBox="0 0 24 24" fill="none">
            <path d="M7 14V3H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3Zm0 0 5 8c2 0 3-2 2-4l-1-4h6a2 2 0 0 0 2-2l-2-7a2 2 0 0 0-2-2H7"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
    `,

    share: `
        <svg viewBox="0 0 24 24" fill="none">
            <path d="M12 16V3m-5 5 5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
    `,

    retry: `
        <svg viewBox="0 0 24 24" fill="none">
            <path d="M20 7v5h-5M4 17v-5h5"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M5.5 9a7 7 0 0 1 11.6-2L20 12M4 12l2.9 5a7 7 0 0 0 11.6-2"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
    `

};


    actions.forEach(item => {

    const button = document.createElement("button");

    button.type = "button";
    button.classList.add("message-action-btn");

    button.dataset.action = item.action;

    button.title = item.label;
    button.setAttribute("aria-label", item.label);

    button.innerHTML = `
        <span class="action-icon">
            ${actionIcons[item.icon]}
        </span>
    `;

    // MESSAGE ACTION EVENTS
    button.addEventListener("click", async () => {

        const action = item.action;

        // COPY MESSAGE
        if (action === "copy") {

            const copied = await axionCopyText(content);

            if (copied) {
                axionToast("Message copied to clipboard.", "success");
            } else {
                axionToast("Could not copy this message.", "error");
            }

        }

        // LIKE / DISLIKE
        if (action === "like" || action === "dislike") {

            const oppositeAction = action === "like"
                ? "dislike"
                : "like";

            const oppositeButton = messageActions.querySelector(
                `[data-action="${oppositeAction}"]`
            );

            if (button.classList.contains("selected")) {

                button.classList.remove("selected");

            } else {

                button.classList.add("selected");
                oppositeButton?.classList.remove("selected");

            }

            axionToast(
                action === "like"
                    ? "Thanks for your feedback!"
                    : "Thanks. I'll use your feedback to improve.",
                "success"
            );

        }

        // EDIT USER MESSAGE

if (action === "edit" && role === "user") {

    messageInput.value = content;

    messageInput.style.height = "auto";
    messageInput.style.height =
        `${messageInput.scrollHeight}px`;

    messageInput.focus();

    messageInput.setSelectionRange(
        messageInput.value.length,
        messageInput.value.length
    );

    axionToast(
        "Message loaded. You can now edit it.",
        "success"
    );

}

// SHARE ASSISTANT MESSAGE
if (action === "share" && role === "assistant") {

    const shareData = {
        title: "AXION AI Response",
        text: content
    };

    // Use native sharing where supported
    if (navigator.share) {

        try {

            await navigator.share(shareData);

            axionToast(
                "Response shared successfully.",
                "success"
            );

        } catch (error) {

            if (error.name !== "AbortError") {

                console.error("AXION SHARE ERROR:", error);

                axionToast(
                    "Unable to share this response.",
                    "error"
                );

            }

        }

    } else {

        // Clipboard fallback
        const copied = await axionCopyText(content);

        if (copied) {

            axionToast(
                "Response copied. You can now share it.",
                "success"
            );

        } else {

            axionToast(
                "Could not share or copy this response.",
                "error"
            );

        }

    }

}

    });

    messageActions.appendChild(button);

});

    messageContent.appendChild(messageActions);

    

    // ADD MESSAGE TO CHAT
    messageContainer.appendChild(avatar);
    messageContainer.appendChild(messageContent);

    chatArea.appendChild(messageContainer);

    return messageContainer;
}



// ==========================================
// TYPING INDICATOR
// ==========================================

function showTypingIndicator() {

    const indicator = document.createElement("div");

    indicator.classList.add("message", "assistant");
    indicator.id = "typing-indicator";

    indicator.innerHTML = `
        <div class="message-avatar">✦</div>

        <div class="message-content">
            <span class="message-sender">AXION</span>

            <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;

    chatArea.appendChild(indicator);

    chatArea.scrollTop = chatArea.scrollHeight;
}


function removeTypingIndicator() {

    const indicator = document.getElementById("typing-indicator");

    if (indicator) {
        indicator.remove();
    }
}


// ==========================================
// STREAMING CHAT - AXION 3.1
// ==========================================

async function sendMessage() {

    const message = messageInput.value.trim();

    if (!message || isLoading) {
        return;
    }

    if (welcomeScreen.parentElement === chatArea) {
        welcomeScreen.remove();
    }

    setChatLayout(true);

    // Display user message

    addMessage("user", message);

    // Preserve the message until AXION confirms completion
saveOfflineDraft(message);

    messageInput.value = "";
    messageInput.style.height = "auto";

    isLoading = true;
    sendBtn.disabled = true;

    let assistantContainer = null;
    let assistantBody = null;

    let fullResponse = "";

    let streamCompleted = false;

    // Track whether the user wants automatic scrolling

    let followStream = true;
    let userInterruptedScroll = false;

    function handleManualScroll() {

        const distanceFromBottom =
            chatArea.scrollHeight -
            chatArea.scrollTop -
            chatArea.clientHeight;

        if (distanceFromBottom > 120) {
            followStream = false;
            userInterruptedScroll = true;
        } else {
            followStream = true;
            userInterruptedScroll = false;
        }
    }

    chatArea.addEventListener("scroll", handleManualScroll);

    function scrollToBottom() {

        chatArea.scrollTop = chatArea.scrollHeight;

    }

    function renderStream() {

        assistantBody.innerHTML = renderMarkdown(fullResponse);

        if (followStream) {
            scrollToBottom();
        }

    }

    try {

        const response = await fetch(`${API_URL}/chat/stream`, {

            method: "POST",

            headers: getAuthHeaders({
    "Content-Type": "application/json"
}),

            body: JSON.stringify({
    message: message,
    session_id: sessionId,

    profile: JSON.parse(
        localStorage.getItem(getAccountStorageKey("axion-profile")) || "{}"
    ),

    memories: JSON.parse(
        localStorage.getItem(getAccountStorageKey("axion-memories")) || "[]"
    ).slice(0, 5)
})

        });

        if (!response.ok) {

            let errorMessage = "Something went wrong.";

            try {
                const data = await response.json();
                errorMessage = data.detail || errorMessage;
            } catch (error) {
                // Keep default error message
            }

            throw new Error(errorMessage);

        }

        if (!response.body) {
            throw new Error("Streaming is not supported by this browser.");
        }

        // Read streaming response

        const reader = response.body.getReader();

        const decoder = new TextDecoder();

        let buffer = "";

        async function processEvent(eventText) {

            const lines = eventText.split("\n");

            for (const line of lines) {

                if (!line.startsWith("data:")) {
                    continue;
                }

                const rawData = line.slice(5).trim();

                if (!rawData) {
                    continue;
                }

                const event = JSON.parse(rawData);

                // STREAM STARTED

                if (event.type === "start") {

                    sessionId = event.session_id;

                    sessionStorage.setItem(
    getAccountStorageKey("axion_session_id"),
    sessionId
);

localStorage.setItem(
    getAccountStorageKey("axion_last_active_conversation"),
    sessionId
);

                    // Create assistant message container

                    assistantContainer = addMessage(
                        "assistant",
                        ""
                    );

                    assistantBody = assistantContainer.querySelector(
                        ".message-body"
                    );

                    assistantBody.classList.add("streaming-cursor");

                    scrollToBottom();

                }

                // RECEIVE RESPONSE CHUNK

                else if (event.type === "chunk") {

                    fullResponse += event.content;

                    renderStream();

                }

                // STREAM COMPLETED

                else if (event.type === "done") {

                    streamCompleted = true;

                    // Message successfully processed
localStorage.removeItem(getDraftStorageKey());

                    if (assistantBody) {

                        assistantBody.classList.remove(
                            "streaming-cursor"
                        );

                    }

                    // Position at beginning of AXION's response
                    // unless the user manually scrolled away.

                    if (!userInterruptedScroll && assistantContainer) {

                        const containerPosition =
                            assistantContainer.getBoundingClientRect().top -
                            chatArea.getBoundingClientRect().top +
                            chatArea.scrollTop;

                        chatArea.scrollTo({
                            top: Math.max(0, containerPosition - 20),
                            behavior: "smooth"
                        });

                    }

                    await updateConversation(message);

                }

                // STREAM ERROR

                else if (event.type === "error") {

                    throw new Error(event.message);

                }

            }

        }

        // Continuously read incoming chunks

        while (true) {

            const { value, done } = await reader.read();

            if (done) {
                break;
            }

            buffer += decoder.decode(value, {
                stream: true
            });

            const events = buffer.split("\n\n");

            buffer = events.pop();

            for (const eventText of events) {

                await processEvent(eventText);

            }

        }

        // Process any remaining buffered data

        buffer += decoder.decode();

        if (buffer.trim()) {

            await processEvent(buffer);

        }

        if (!streamCompleted) {

            throw new Error(
                "The connection ended before AXION completed its response."
            );

        }

    } catch (error) {

        console.error("AXION STREAM ERROR:", error);

        // Restore the original message if sending failed
if (!messageInput.value.trim()) {

    messageInput.value = message;

    messageInput.style.height = "auto";

    messageInput.style.height =
        `${messageInput.scrollHeight}px`;

    saveOfflineDraft(message);

}

        if (assistantBody) {

            assistantBody.classList.remove("streaming-cursor");

            if (!fullResponse) {

                assistantBody.textContent =
                    "I'm having trouble connecting right now. " +
                    error.message;

            } else {

                assistantBody.innerHTML = renderMarkdown(
                             fullResponse +
                            "\n\n*Connection interrupted: " +
                       error.message + "*"
                      );

            }

        } else {

            addMessage(
                "assistant",
                "I'm having trouble connecting right now. " +
                error.message
            );

        }

    } finally {

        chatArea.removeEventListener(
            "scroll",
            handleManualScroll
        );

        isLoading = false;
        sendBtn.disabled = false;

        messageInput.focus();

    }

}


// ==========================================
// BUTTON EVENTS
// ==========================================

sendBtn.addEventListener("click", sendMessage);

newChatBtn.addEventListener("click", createNewSession);


// ==========================================
// ENTER KEY TO SEND
// ==========================================

messageInput.addEventListener("keydown", function(event) {

    const settings = JSON.parse(
        localStorage.getItem(getAccountStorageKey("axion-settings")) || "{}"
    );

    if (
        event.key === "Enter" &&
        !event.shiftKey &&
        settings.enterToSend !== false
    ) {

        event.preventDefault();

        sendMessage();
    }

});

// ==========================================
// AUTO-RESIZE MESSAGE INPUT
// ==========================================

messageInput.addEventListener("input", function() {

    this.style.height = "auto";

    this.style.height = `${this.scrollHeight}px`;

    saveOfflineDraft(this.value);

});

// ==========================================
// SUGGESTION BUTTONS
// ==========================================

document.querySelectorAll(".suggestion").forEach(button => {

    button.addEventListener("click", function() {

        messageInput.value = this.textContent.trim();

        sendMessage();

    });

});


// ==========================================
// AXION BROWSER BACK NAVIGATION
// ==========================================

let axionActiveScreen = null;
const axionScreenClosers = {};

function openAxionScreen(screenName, closeCallback) {

    if (axionActiveScreen === screenName) return;

    axionActiveScreen = screenName;
    axionScreenClosers[screenName] = closeCallback;

    history.pushState(
        { ...history.state, axionScreen: screenName },
        "",
        window.location.href
    );
}

function closeAxionScreen() {

    if (axionActiveScreen) {
        history.back();
    }
}



window.addEventListener("popstate", (event) => {

    const previousScreen = axionActiveScreen;
    const nextScreen = event.state?.axionScreen || null;

    // Close the screen we are leaving
    if (previousScreen && previousScreen !== nextScreen) {

        const closeScreen = axionScreenClosers[previousScreen];

        if (closeScreen) closeScreen();

    }

    // Restore the underlying screen
    axionActiveScreen = nextScreen;

    // Protect the dashboard
    if (!nextScreen) {

        history.pushState(
            { ...history.state, axionDashboard: true },
            "",
            window.location.href
        );

    }

});


// Establish AXION's dashboard history entry
history.pushState(
    { ...history.state, axionDashboard: true },
    "",
    window.location.href
);




// ==========================================
// AXION SETTINGS
// ==========================================

const settingsBtn = document.getElementById("settings-btn");
const settingsOverlay = document.getElementById("settings-overlay");
const closeSettings = document.getElementById("close-settings");
const saveSettings = document.getElementById("save-settings");


// ==========================================
// SETTINGS TAB NAVIGATION
// ==========================================

const settingsNavItems = document.querySelectorAll(
    ".settings-nav-item[data-settings-tab]"
);

const settingsPanels = document.querySelectorAll(
    ".settings-panel"
);

settingsNavItems.forEach(button => {

    button.addEventListener("click", () => {

        const targetTab = button.dataset.settingsTab;

        // Update active navigation item
        settingsNavItems.forEach(item => {
            item.classList.toggle("active", item === button);
        });

        // Display selected settings panel
        settingsPanels.forEach(panel => {
            panel.classList.toggle(
                "active",
                panel.dataset.settingsPanel === targetTab
            );
        });

    });

});


const workspaceInput = document.getElementById("workspace-name");
const enterToggle = document.getElementById("enter-to-send");
const compactToggle = document.getElementById("compact-mode");
const lightModeBtn = document.getElementById("light-mode-btn");
const darkModeBtn = document.getElementById("dark-mode-btn");

let selectedTheme = "dark";
const colorOptions = document.querySelectorAll(".color-option");

let selectedColor = "cyan";

const accentColors = {
    green: "#19C37D",
    purple: "#A78BFA",
    cyan: "#22D3EE",
    orange: "#F59E0B"
};

// Select appearance theme

lightModeBtn.addEventListener("click", () => {
    selectedTheme = "light";

    lightModeBtn.classList.add("selected");
    darkModeBtn.classList.remove("selected");
});

darkModeBtn.addEventListener("click", () => {
    selectedTheme = "dark";

    darkModeBtn.classList.add("selected");
    lightModeBtn.classList.remove("selected");
});


 // Open settings

settingsBtn.addEventListener("click", () => {

    settingsOverlay.classList.add("active");

    openAxionScreen("settings", () => {
        settingsOverlay.classList.remove("active");
    });

});


// Close settings

closeSettings.addEventListener("click", () => {

    closeAxionScreen();

});


// Close settings when clicking backdrop

settingsOverlay.addEventListener("click", (event) => {

    if (event.target === settingsOverlay) {
        closeAxionScreen();
    }

});



// Select accent colour

colorOptions.forEach(button => {

    button.addEventListener("click", () => {

        selectedColor = button.dataset.color;

        colorOptions.forEach(option => {
            option.classList.remove("selected");
        });

        button.classList.add("selected");

    });

});


// Load saved settings

function loadSettings() {

    const settings = JSON.parse(
        localStorage.getItem(getAccountStorageKey("axion-settings")) || "{}"
    );

    workspaceInput.value = settings.workspaceName || "My Workspace";

    enterToggle.checked = settings.enterToSend !== false;

    compactToggle.checked = settings.compactMode || false;

    selectedColor = settings.color || "cyan";
    selectedTheme = settings.theme || "light";

    applySettings();
}


// Apply settings

function applySettings() {

    document.documentElement.style.setProperty(
        "--accent",
        accentColors[selectedColor]
    );

    document.querySelectorAll(".color-option").forEach(button => {

        button.classList.toggle(
            "selected",
            button.dataset.color === selectedColor
        );

    });

    const profileName = document.querySelector(".user-profile h4");

    if (profileName) {
        profileName.textContent =
            workspaceInput.value.trim() || "My Workspace";
    }

    document.body.classList.toggle(
        "compact-mode",
        compactToggle.checked
    );

// Apply appearance theme

document.body.dataset.theme = selectedTheme;

lightModeBtn.classList.toggle("selected", selectedTheme === "light");
darkModeBtn.classList.toggle("selected", selectedTheme === "dark");

document.querySelector('meta[name="theme-color"]')?.setAttribute(
    "content",
    selectedTheme === "light" ? "#F5F7FB" : "#080F1F"
);

}


// Save settings

saveSettings.addEventListener("click", () => {

    const settings = {

        workspaceName: workspaceInput.value.trim() || "My Workspace",

        enterToSend: enterToggle.checked,

        compactMode: compactToggle.checked,

        color: selectedColor,
        theme: selectedTheme

    };

    localStorage.setItem(getAccountStorageKey("axion-settings"),
        JSON.stringify(settings)
    );

    applySettings();

    closeAxionScreen();

});


// Apply saved settings on startup

loadSettings();


// ==========================================
// AXION DATABASE-POWERED CONVERSATION HISTORY
// ==========================================

const conversationList = document.getElementById("conversation-list");

const searchToggle = document.getElementById("search-toggle");
const searchContainer = document.getElementById("chat-search-container");
const searchInput = document.getElementById("chat-search-input");

let conversations = [];


// ==========================================
// LOAD CONVERSATIONS FROM POSTGRESQL
// ==========================================

async function loadConversations() {

    try {

        const response = await fetch(`${API_URL}/conversations`, {
    headers: getAuthHeaders()
});

        if (!response.ok) {
            throw new Error("Unable to retrieve saved conversations.");
        }

        conversations = await response.json();

        renderConversationList();

    } catch (error) {

        console.error("AXION HISTORY ERROR:", error);

    }

}


// ==========================================
// SEARCH CONVERSATIONS
// ==========================================

searchToggle.addEventListener("click", () => {

    const isOpen = searchContainer.classList.toggle("active");

    searchToggle.classList.toggle("active", isOpen);

    if (isOpen) {

        searchInput.focus();

    } else {

        searchInput.value = "";

        renderConversationList();

    }

});


searchInput.addEventListener("input", () => {

    renderConversationList();

});


// ==========================================
// UPDATE CONVERSATION LIST
// ==========================================

async function updateConversation(message) {

    await loadConversations();

}


// ==========================================
// DISPLAY CONVERSATIONS
// ==========================================

function renderConversationList() {

    conversationList.innerHTML = "";

    const searchTerm = searchInput.value.trim().toLowerCase();

    const filteredConversations = conversations.filter(conversation =>
        conversation.title.toLowerCase().includes(searchTerm)
    );

    if (conversations.length === 0) {
        conversationList.innerHTML =
            '<p class="empty-history">No conversations yet</p>';
        return;
    }

    if (filteredConversations.length === 0) {
        conversationList.innerHTML =
            '<p class="empty-history">No matching conversations found.</p>';
        return;
    }

    filteredConversations.forEach(conversation => {

        const item = document.createElement("div");
        item.className = "history-item";

        if (conversation.id === sessionId) {
            item.classList.add("active");
        }

        const title = document.createElement("span");
        title.className = "history-title";
        title.textContent = "💬 " + conversation.title;

        // RENAME BUTTON
        const renameButton = document.createElement("button");
        renameButton.className = "rename-chat";
        renameButton.textContent = "✎";
        renameButton.title = "Rename conversation";

        renameButton.addEventListener("click", event => {
            event.stopPropagation();
            renameConversation(conversation.id, conversation.title);
        });

        // DELETE BUTTON
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-chat";
        deleteButton.textContent = "×";
        deleteButton.title = "Delete conversation";

        deleteButton.addEventListener("click", event => {
            event.stopPropagation();
            deleteConversation(conversation.id);
        });

        item.appendChild(title);
        item.appendChild(renameButton);
        item.appendChild(deleteButton);

        item.addEventListener("click", () => {
            openConversation(conversation.id);
        });

        conversationList.appendChild(item);

    });

}


// ==========================================
// RENAME CONVERSATION
// ==========================================

async function renameConversation(id, currentTitle) {

    const newTitle = await axionInput({
    title: "Rename Conversation",
    message: "Give this conversation a meaningful title.",
    placeholder: "Enter conversation title...",
    defaultValue: currentTitle,
    confirmText: "Save Changes",
    cancelText: "Cancel",
    maxLength: 255
});

if (newTitle === null) return;

    if (newTitle === null) return;

    const trimmedTitle = newTitle.trim();

    if (!trimmedTitle) {
        axionToast(
            "Conversation title cannot be empty.",
            "warning"
        );
        return;
    }

    if (trimmedTitle.length > 255) {
        axionToast(
            "Conversation titles cannot exceed 255 characters.",
            "warning"
        );
        return;
    }

    if (trimmedTitle === currentTitle) return;

    try {

        const response = await fetch(
            `${API_URL}/conversations/${id}`,
            {
                method: "PATCH",
                headers: getAuthHeaders({
                    "Content-Type": "application/json"
                }),
                body: JSON.stringify({
                    title: trimmedTitle
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Could not rename conversation."
            );
        }

        await loadConversations();

        axionToast(
            "Your conversation has been renamed successfully.",
            "success"
        );

    } catch (error) {

        axionToast(
            "Rename failed: " + error.message,
            "error"
        );

        console.error(error);

    }

}




// ==========================================
// OPEN PREVIOUS CONVERSATION
// ==========================================

async function openConversation(id) {

    try {

        const response = await fetch(
    `${API_URL}/chat/history/${id}`,
    {
        headers: getAuthHeaders()
    }
);

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.detail || "Could not retrieve conversation."
            );

        }


        sessionId = id;

        sessionStorage.setItem(getAccountStorageKey("axion_session_id"), id);

        localStorage.setItem(
    getAccountStorageKey("axion_last_active_conversation"),
    id
);


        chatArea.innerHTML = "";

        setChatLayout(true);
    data.messages.forEach(message => {

            addMessage(
                message.role === "user" ? "user" : "assistant",
                message.content
            );

        });


        renderConversationList();

    } catch (error) {

        axionToast(
    "Unable to open conversation: " + error.message,
    "error",
    "Unable to Open Chat"
);

        console.error(error);

    }
}

 // ==========================================
 // DELETE CONVERSATION
 // ==========================================

async function deleteConversation(id) {

    const confirmed = await axionConfirm({
        title: "Delete Conversation?",
        message: "This conversation and its messages will be permanently deleted. This action cannot be undone.",
        confirmText: "Delete",
        cancelText: "Keep Conversation",
        icon: "⚠",
        danger: true
    });

    if (!confirmed) return;

    try {

        const response = await fetch(
            `${API_URL}/chat/clear/${id}`,
            {
                method: "DELETE",
                headers: getAuthHeaders()
            }
        );

        if (!response.ok) {

            const data = await response.json();

            throw new Error(
                data.detail || "Deletion failed."
            );

        }

        // Remove deleted conversation from last-active storage
        const lastActiveKey = getAccountStorageKey(
            "axion_last_active_conversation"
        );

        if (localStorage.getItem(lastActiveKey) === String(id)) {
            localStorage.removeItem(lastActiveKey);
        }

        // Reset current chat if it was deleted
        if (String(sessionId) === String(id)) {
            createNewSession();
        }

        await loadConversations();

    } catch (error) {

        axionToast(
            "Could not delete conversation: " + error.message,
            "error",
            "Delete Failed"
        );

    }

}



// Conversation history will load after authentication.    

// ==========================================
// AXION PERSONAL MEMORY SYSTEM
// ==========================================

const memoryBtn = document.getElementById("memory-btn");
const memoryOverlay = document.getElementById("memory-overlay");
const closeMemory = document.getElementById("close-memory");

const memoryInput = document.getElementById("memory-input");
const memoryCategory = document.getElementById("memory-category");
const customMemoryCategory = document.getElementById("custom-memory-category");

const addMemoryBtn = document.getElementById("add-memory");
const memoryList = document.getElementById("memory-list");


// LOAD SAVED MEMORIES

let memories = JSON.parse(
    localStorage.getItem(getAccountStorageKey("axion-memories")) || "[]"
);


// OPEN MEMORY

memoryBtn.addEventListener("click", () => {

    memoryOverlay.classList.add("active");

    renderMemories();

});


// CLOSE MEMORY

closeMemory.addEventListener("click", () => {

    memoryOverlay.classList.remove("active");

});


// SAVE MEMORIES

function saveMemories() {

    localStorage.setItem(getAccountStorageKey("axion-memories"),
        JSON.stringify(memories)
    );

}

// Show custom category input when selected
memoryCategory.addEventListener("change", () => {
    if (memoryCategory.value === "Custom") {
        customMemoryCategory.style.display = "block";
        customMemoryCategory.focus();
    } else {
        customMemoryCategory.style.display = "none";
        customMemoryCategory.value = "";
    }
});


// ADD MEMORY

addMemoryBtn.addEventListener("click", () => {
    const content = memoryInput.value.trim();

    let category = memoryCategory.value;

    if (!content) {
        axionToast(
    "Please enter something you want AXION to remember.",
    "warning",
    "Memory Required"
);
        return;
    }

    if (category === "Custom") {
        category = customMemoryCategory.value.trim();

        if (!category) {
            axionToast(
    "Please enter a category for this memory.",
    "warning",
    "Category Required"
);
            return;
        }
    }

    memories.unshift({
        id: Date.now().toString(),
        content: content,
        category: category,
        createdAt: new Date().toISOString()
    });

    saveMemories();

    memoryInput.value = "";
    memoryCategory.value = "Personal";
    customMemoryCategory.value = "";
    customMemoryCategory.style.display = "none";

        renderMemories();

    axionToast(
        "Your memory has been saved successfully.",
        "success",
        "Memory Saved"
    );
});

function updateMemoryCategoryColor() {
    const colors = {
        Study: "#60A5FA",
        Work: "#C084FC",
        Personal: "#4ADE80",
        Projects: "#22D3EE",
        Important: "#FB923C",
        Custom: "#CBD5E1"
    };

    memoryCategory.style.color =
        colors[memoryCategory.value] || "#CBD5E1";
}

memoryCategory.addEventListener("change", updateMemoryCategoryColor);

updateMemoryCategoryColor();

    
// DISPLAY MEMORIES

function renderMemories() {
    memoryList.innerHTML = "";

    if (memories.length === 0) {
        memoryList.innerHTML =
            '<p class="empty-memory">No memories saved yet.</p>';
        return;
    }

    memories.forEach(memory => {
        const card = document.createElement("div");
        card.className = "memory-card";

        const memoryContent = document.createElement("div");
        memoryContent.className = "memory-content";

        const category = document.createElement("span");
        category.className = "memory-category";

        const categoryName = memory.category || "Personal";

        category.textContent = categoryName;
        category.dataset.category = categoryName;

        const content = document.createElement("p");
        content.textContent = memory.content;

        const deleteButton = document.createElement("button");
        deleteButton.className = "memory-delete";
        deleteButton.textContent = "×";
        deleteButton.title = "Delete memory";

        deleteButton.addEventListener("click", () => {
            deleteMemory(memory.id);
        });

        memoryContent.appendChild(category);
        memoryContent.appendChild(content);

        card.appendChild(memoryContent);
        card.appendChild(deleteButton);

        memoryList.appendChild(card);
    });
}


// DELETE MEMORY

function deleteMemory(id) {

    memories = memories.filter(memory => memory.id !== id);

    saveMemories();

    renderMemories();

}


// ==========================================
// AXION PERSONAL PROFILE
// ==========================================

const profileBtn = document.getElementById("profile-btn");

const profileOverlay = document.getElementById("profile-overlay");

const closeProfile = document.getElementById("close-profile");

const saveProfileBtn = document.getElementById("save-profile");


// PROFILE INPUTS

const profileName = document.getElementById("profile-name");

const profileRole = document.getElementById("profile-role");

const profileInterests = document.getElementById("profile-interests");

const profileGoals = document.getElementById("profile-goals");



// OPEN PROFILE

profileBtn.addEventListener("click", () => {

    profileOverlay.classList.add("active");

    openAxionScreen("profile", () => {
        profileOverlay.classList.remove("active");
    });

});


// CLOSE PROFILE

closeProfile.addEventListener("click", () => {

    closeAxionScreen();

});



// LOAD PROFILE

function loadProfile() {

    const profile = JSON.parse(
        localStorage.getItem(getAccountStorageKey("axion-profile")) || "{}"
    );

    profileName.value = profile.name || "";

    profileRole.value = profile.role || "";

    profileInterests.value = profile.interests || "";

    profileGoals.value = profile.goals || "";

}


// SAVE PROFILE

saveProfileBtn.addEventListener("click", () => {

    const profile = {

        name: profileName.value.trim(),

        role: profileRole.value.trim(),

        interests: profileInterests.value.trim(),

        goals: profileGoals.value.trim()

    };

    localStorage.setItem(getAccountStorageKey("axion-profile"),
        JSON.stringify(profile)
    );

    axionToast(
    "Your profile has been updated successfully.",
    "success",
    "Profile Saved"
);

    closeAxionScreen();

});


// LOAD PROFILE ON STARTUP

loadProfile();

// ==========================================
// ACCOUNT MODAL
// ==========================================

const accountBtn = document.getElementById("account-btn");
const accountOverlay = document.getElementById("account-overlay");
const closeAccountBtn = document.getElementById("close-account");

const accountName = document.getElementById("account-name");
const accountEmail = document.getElementById("account-email");
const accountAvatar = document.getElementById("account-avatar");


// LOAD LOGGED-IN ACCOUNT DETAILS
function loadAccountDetails() {

    console.log("AXION: Loading account details...");

    const savedUser = localStorage.getItem(AUTH_USER_KEY);

    console.log("Saved user:", savedUser);

    if (!savedUser) {
        console.error("No saved user found.");
        return;
    }

    const user = JSON.parse(savedUser);

    console.log("Parsed user:", user);

    accountName.textContent = user.name;
    accountEmail.textContent = user.email;

    accountAvatar.textContent = user.name
        .split(" ")
        .map(part => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    console.log("Account details populated successfully.");

}


 // OPEN ACCOUNT
accountBtn?.addEventListener("click", () => {

    console.log("ACCOUNT BUTTON CLICKED!");

    loadAccountDetails();

    accountOverlay.classList.add("active");

    openAxionScreen("account", () => {
        accountOverlay.classList.remove("active");
    });

    console.log("Account modal opened!");

});


// CLOSE ACCOUNT
closeAccountBtn?.addEventListener("click", () => {

    closeAxionScreen();

});


// CLOSE WHEN CLICKING OUTSIDE THE MODAL
accountOverlay?.addEventListener("click", (event) => {

    if (event.target === accountOverlay) {
        closeAxionScreen();
    }

});


// ==========================================
// COPY AXION SHARE LINK
// ==========================================

const copyAxionLinkBtn = document.getElementById("copy-axion-link");
const axionShareLink = document.getElementById("axion-share-link");

copyAxionLinkBtn?.addEventListener("click", async () => {

    const copied = await axionCopyText(axionShareLink.value);

    if (copied) {

        axionToast("AXION link copied successfully.", "success");

    } else {

        axionToast("Could not copy the AXION link.", "error");

    }

});


// ==========================================
// SOCIAL MEDIA SHARING
// ==========================================

const socialShareButtons = document.querySelectorAll("[data-share]");

socialShareButtons.forEach(button => {

    button.addEventListener("click", () => {

        const platform = button.dataset.share;

        const link = axionShareLink.value;

        const message =
            "Meet AXION — your personal AI assistant. Intelligence. Beyond Boundaries.";

        const encodedLink = encodeURIComponent(link);
        const encodedMessage = encodeURIComponent(message);

        let shareURL = "";

        if (platform === "whatsapp") {

            shareURL = `https://wa.me/?text=${encodeURIComponent(message + " " + link)}`;

        }

        if (platform === "facebook") {

            shareURL = `https://www.facebook.com/sharer/sharer.php?u=${encodedLink}`;

        }

        if (platform === "x") {

            shareURL = `https://twitter.com/intent/tweet?text=${encodedMessage}&url=${encodedLink}`;

        }

        if (platform === "linkedin") {

            shareURL = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedLink}`;

        }

        if (shareURL) {

            window.open(shareURL, "_blank", "noopener,noreferrer");

        }

    });

});


// ==========================================
// ACCOUNT DELETION — NOT YET AVAILABLE
// ==========================================

const deleteAccountBtn = document.getElementById("delete-account-btn");

// DELETE ACCOUNT CONFIRMATION
const deleteAccountOverlay = document.getElementById("delete-account-overlay");
const cancelDeleteAccountBtn = document.getElementById("cancel-delete-account");
const confirmDeleteAccountBtn = document.getElementById("confirm-delete-account");

const deleteConfirmText = document.getElementById("delete-confirm-text");
const deleteAccountPassword = document.getElementById("delete-account-password");

// Validate confirmation fields
function validateDeleteAccountForm() {
    const confirmation = deleteConfirmText.value.trim();
    const password = deleteAccountPassword.value;

    confirmDeleteAccountBtn.disabled =
        confirmation !== "DELETE" || password.length === 0;
}


// Open confirmation modal
deleteAccountBtn?.addEventListener("click", () => {

    deleteConfirmText.value = "";
    deleteAccountPassword.value = "";

    validateDeleteAccountForm();

    deleteAccountOverlay.classList.add("active");

    openAxionScreen("delete-account", () => {
        deleteAccountOverlay.classList.remove("active");
    });

});


// Watch confirmation inputs
deleteConfirmText.addEventListener("input", validateDeleteAccountForm);
deleteAccountPassword.addEventListener("input", validateDeleteAccountForm);


// Reset deletion form
function resetDeleteAccountForm() {

    deleteConfirmText.value = "";
    deleteAccountPassword.value = "";

    validateDeleteAccountForm();

}


// Cancel deletion
cancelDeleteAccountBtn.addEventListener("click", () => {

    closeAxionScreen();

    resetDeleteAccountForm();

});


const cancelDeleteSecondary = document.getElementById("cancel-delete-secondary");

cancelDeleteSecondary?.addEventListener("click", () => {

    closeAxionScreen();

    resetDeleteAccountForm();

});

// Close when clicking outside the modal
deleteAccountOverlay.addEventListener("click", (event) => {

    if (event.target === deleteAccountOverlay) {

        closeAxionScreen();

        resetDeleteAccountForm();

    }

});



// SECURE ACCOUNT DELETION
confirmDeleteAccountBtn.addEventListener("click", async () => {

    const password = deleteAccountPassword.value;

    if (deleteConfirmText.value.trim() !== "DELETE" || !password) {
        return;
    }

    let deletedUser;

    try {
        deletedUser = JSON.parse(
            localStorage.getItem(AUTH_USER_KEY) || "null"
        );
    } catch {
        axionToast("Could not identify your account.", "error");
        return;
    }

    if (!deletedUser) {
        axionToast("Please sign in again.", "error");
        return;
    }

    confirmDeleteAccountBtn.disabled = true;
    confirmDeleteAccountBtn.textContent = "Deleting...";

    try {

        const response = await fetch(
            `${API_URL}/auth/delete-account`,
            {
                method: "DELETE",
                headers: {
                    ...getAuthHeaders(),
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ password })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.detail || "Account deletion failed."
            );
        }

        // REMOVE ONLY THIS ACCOUNT'S LOCAL DATA
        const accountPrefix = `axion-user-${deletedUser.id}-`;

        for (let i = localStorage.length - 1; i >= 0; i--) {
            const key = localStorage.key(i);

            if (key && key.startsWith(accountPrefix)) {
                localStorage.removeItem(key);
            }
        }

        for (let i = sessionStorage.length - 1; i >= 0; i--) {
            const key = sessionStorage.key(i);

            if (key && key.startsWith(accountPrefix)) {
                sessionStorage.removeItem(key);
            }
        }

        // CLEAR AUTHENTICATION
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);

        sessionStorage.removeItem("axion_session_id");

        deleteAccountOverlay.classList.remove("active");

        axionToast(
            "Your AXION account has been permanently deleted.",
            "success"
        );

        // Return to the authentication screen
        setTimeout(() => {
            window.location.reload();
        }, 1200);

    } catch (error) {

        console.error("AXION account deletion error:", error);

        axionToast(error.message, "error");

        confirmDeleteAccountBtn.textContent = "Delete account";
        validateDeleteAccountForm();

    }

});

// ==========================================
// AXION CHAT OPTIONS
// ==========================================

const chatMenuBtn = document.getElementById("chat-menu-btn");

const chatDropdown = document.getElementById("chat-dropdown");


// OPEN/CLOSE MENU

chatMenuBtn.addEventListener("click", (event) => {

    event.stopPropagation();

    chatDropdown.classList.toggle("active");

});


// CLOSE MENU WHEN CLICKING OUTSIDE

document.addEventListener("click", (event) => {

    if (!chatDropdown.contains(event.target)) {

        chatDropdown.classList.remove("active");

    }

});


// COPY CONVERSATION

document.getElementById("copy-chat").addEventListener("click", async () => {

    const messages = chatArea.querySelectorAll(".message");

    if (messages.length === 0) {

        axionToast("There is no conversation to copy.", "warning", "Nothing to Copy");

        return;

    }

    const conversation = Array.from(messages).map(message => {

        const sender = message.querySelector(".message-sender").textContent;

        const content = message.querySelector(".message-body")?.innerText || "";

        return `${sender}: ${content}`;

    }).join("\n\n--------------------------\n\n");

    const copied = await axionCopyText(conversation);

if (copied) {
    axionToast("Conversation copied to clipboard.", "success", "Copied");
} else {
    axionToast(
        "Could not copy the conversation.",
        "error",
        "Copy Failed"
    );
}

    chatDropdown.classList.remove("active");

});


// EXPORT CONVERSATION

document.getElementById("export-chat").addEventListener("click", () => {

    const messages = chatArea.querySelectorAll(".message");

    if (messages.length === 0) {

        axionToast("There is no conversation to export.", "warning", "Nothing to Export");

        return;

    }

    const conversation = Array.from(messages).map(message => {

        const sender = message.querySelector(".message-sender").textContent;

        const content = message.querySelector(".message-body")?.innerText || "";

        return `${sender}:\n${content}`;

    }).join("\n\n--------------------------\n\n");

    const blob = new Blob([conversation], {
        type: "text/plain"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = `AXION-conversation-${Date.now()}.txt`;

    axionToast(
    "Your conversation has been exported successfully.",
    "success",
    "Export Complete"
);

    link.click();

    URL.revokeObjectURL(url);

    chatDropdown.classList.remove("active");

});


// CLEAR CURRENT CONVERSATION

document.getElementById("clear-chat").addEventListener("click", async () => {

    const confirmed = await axionConfirm({
    title: "Clear Conversation?",
    message: "All messages in this conversation will be permanently deleted. This action cannot be undone.",
    confirmText: "Clear Messages",
    cancelText: "Cancel",
    icon: "⚠",
    danger: true
});

if (!confirmed) return;

    if (sessionId) {

        try {

            const response = await fetch(
                `${API_URL}/chat/clear/${sessionId}`,
                {
    method: "DELETE",
    headers: getAuthHeaders()
}
            );

            if (!response.ok) {

                throw new Error("Backend could not clear the conversation.");

            }

        } catch (error) {

            axionToast(error.message, "error", "Clear Failed");

            return;

        }

        conversations = conversations.filter(
            chat => chat.id !== sessionId
        );

        saveConversations();

    }

    createNewSession();

    renderConversationList();

    chatDropdown.classList.remove("active");

});


// ==========================================
// ABOUT AXION
// ==========================================

const aboutBtn = document.getElementById("about-void");
const aboutOverlay = document.getElementById("about-overlay");
const closeAboutBtn = document.getElementById("close-about");

aboutBtn?.addEventListener("click", () => {

    chatDropdown.classList.remove("active");

    aboutOverlay.classList.add("active");

});

closeAboutBtn?.addEventListener("click", () => {

    aboutOverlay.classList.remove("active");

});

// Close when clicking outside the modal
aboutOverlay?.addEventListener("click", (event) => {

    if (event.target === aboutOverlay) {
        aboutOverlay.classList.remove("active");
    }

});

// Close with Escape key
document.addEventListener("keydown", (event) => {

    if (
        event.key === "Escape" &&
        aboutOverlay?.classList.contains("active")
    ) {
        aboutOverlay.classList.remove("active");
    }

});



// ===============================
// PERSONALISED WELCOME GREETING
// ===============================

function updateWelcomeGreeting() {


const welcomeTitle = document.getElementById("welcome-title");
const welcomeSubtitle = document.getElementById("welcome-subtitle");

if (!welcomeTitle || !welcomeSubtitle) return;

// Retrieve authenticated account
let authUser = {};

try {
    authUser = JSON.parse(
        localStorage.getItem("axion-auth-user") || "{}"
    );
} catch (error) {
    console.error("Could not load authenticated user:", error);
}

// Retrieve personal profile
let profile = {};

try {
    profile = JSON.parse(
        localStorage.getItem(getAccountStorageKey("axion-profile")) || "{}"
    );
} catch (error) {
    console.error("Could not load profile:", error);
}

// Authenticated account name takes priority
const name = authUser.name?.trim() || profile.name?.trim();

// Determine time of day
const hour = new Date().getHours();

let greeting;

if (hour < 12) {
    greeting = "Good morning";
} else if (hour < 17) {
    greeting = "Good afternoon";
} else {
    greeting = "Good evening";
}

// Display personalised greeting
welcomeTitle.textContent = name
    ? `${greeting}, ${name} 👋`
    : "Welcome to AXION.";

welcomeSubtitle.textContent =
    "Your personal AI assistant is ready. What shall we accomplish today?";


}

// Update greeting
updateWelcomeGreeting();

// Update greeting when profile is saved
document.getElementById("save-profile")?.addEventListener("click", () => {
updateWelcomeGreeting();
});


// =================================
// AXION MOBILE NAVIGATION LOGIC
// =================================

const mobileMenuBtn = document.getElementById("mobile-menu-btn");

const mobileSidebar = document.querySelector(".sidebar");

const mobileOverlay = document.getElementById(
    "mobile-sidebar-overlay"
);

// Open sidebar
function openMobileMenu() {

    mobileSidebar.classList.add("mobile-open");

    mobileOverlay.classList.add("active");

}

// Close sidebar
function closeMobileMenu() {

    mobileSidebar.classList.remove("mobile-open");

    mobileOverlay.classList.remove("active");

}

// Hamburger button
mobileMenuBtn?.addEventListener("click", () => {

    if (mobileSidebar.classList.contains("mobile-open")) {

        closeMobileMenu();

    } else {

        openMobileMenu();

    }

});

// Close when background is clicked
mobileOverlay?.addEventListener("click", closeMobileMenu);

// Close after selecting a sidebar option
mobileSidebar?.addEventListener("click", (event) => {

    if (
        event.target.closest(".sidebar-item") ||
        event.target.closest(".nav-link") ||
        event.target.closest("#new-chat")
    ) {

        closeMobileMenu();

    }

});

// Close using Escape key
document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {

        closeMobileMenu();

    }

});


// AXION Loading Screen

window.addEventListener("load", () => {
    const loadingScreen = document.getElementById("loading-screen");

    setTimeout(() => {
        loadingScreen.classList.add("hidden");

        setTimeout(() => {
            loadingScreen.remove();
        }, 800);

    }, 1200);
});

// ==========================================
// AXION SERVICE WORKER REGISTRATION
// ==========================================

if ("serviceWorker" in navigator) {

    window.addEventListener("load", async () => {

        try {

            const registration = await navigator.serviceWorker.register(
                "/service-worker.js"
            );

            console.log(
                "AXION Service Worker registered:",
                registration.scope
            );

        } catch (error) {

            console.error(
                "AXION Service Worker registration failed:",
                error
            );

        }

    });

}

// ==========================================
// AXION NETWORK STATUS
// ==========================================

let networkNotice = null;

function createNetworkNotice() {

    networkNotice = document.createElement("div");

    networkNotice.id = "network-notice";
    networkNotice.className = "network-notice";

    document.body.appendChild(networkNotice);

}

function updateNetworkStatus() {

    if (!networkNotice) {
        createNetworkNotice();
    }

    const isOnline = navigator.onLine;

    document.body.classList.toggle("offline-mode", !isOnline);

    if (!isOnline) {

        networkNotice.textContent =
            "⚠ You're offline. AXION's interface is still available.";

        networkNotice.classList.add("visible");
        networkNotice.classList.remove("online");

    } else {

        networkNotice.textContent =
            "✓ Connection restored. You're back online.";

        networkNotice.classList.add("visible", "online");

        setTimeout(() => {
            networkNotice.classList.remove("visible");
        }, 3000);

    }

}

window.addEventListener("online", updateNetworkStatus);
window.addEventListener("offline", updateNetworkStatus);

updateNetworkStatus();

// ==========================================
// AXION LOGIN / REGISTRATION TOGGLE
// ==========================================

let isRegistering = false;

const authForm = document.getElementById("auth-form");
const authTitle = document.getElementById("auth-title");
const authSubtitle = document.getElementById("auth-subtitle");
const authNameGroup = document.getElementById("auth-name-group");
const authConfirmGroup = document.getElementById("auth-confirm-group");
const authSwitchText = document.getElementById("auth-switch-text");
const authToggleBtn = document.getElementById("auth-toggle-btn");
const authSubmitBtn = document.getElementById("auth-submit-btn");
const authError = document.getElementById("auth-error");

authToggleBtn.addEventListener("click", () => {

    isRegistering = !isRegistering;

    authError.textContent = "";

    authForm.reset();

    if (isRegistering) {

        authTitle.textContent = "Create Account";

        authSubtitle.textContent =
            "Create your personal AXION workspace.";

        authNameGroup.hidden = false;
        authConfirmGroup.hidden = false;

        authSwitchText.textContent =
            "Already have an account?";

        authToggleBtn.textContent = "Sign In";

        authSubmitBtn.textContent = "Create Account";

        document.getElementById("auth-name").required = true;

        document.getElementById("auth-confirm-password").required = true;

    } else {

        authTitle.textContent = "Welcome Back";

        authSubtitle.textContent =
            "Sign in to continue to your personal assistant.";

        authNameGroup.hidden = true;
        authConfirmGroup.hidden = true;

        authSwitchText.textContent =
            "Don't have an account?";

        authToggleBtn.textContent = "Create Account";

        authSubmitBtn.textContent = "Sign In";

        document.getElementById("auth-name").required = false;

        document.getElementById("auth-confirm-password").required = false;
    }

});

// ==========================================
// AXION PASSWORD VISIBILITY TOGGLE
// ==========================================

document.querySelectorAll(".password-toggle").forEach(button => {

    button.addEventListener("click", () => {

        const targetId = button.dataset.target;
        const passwordInput = document.getElementById(targetId);

        if (passwordInput.type === "password") {

            passwordInput.type = "text";
            button.textContent = "🙈";
            button.setAttribute("aria-label", "Hide password");

        } else {

            passwordInput.type = "password";
            button.textContent = "👁";
            button.setAttribute("aria-label", "Show password");

        }

    });

});

// DELETE ACCOUNT PASSWORD VISIBILITY
const toggleDeletePassword = document.getElementById("toggle-delete-password");

toggleDeletePassword?.addEventListener("click", () => {
    const showing = deleteAccountPassword.type === "text";

    deleteAccountPassword.type = showing ? "password" : "text";

    toggleDeletePassword.setAttribute(
        "aria-label",
        showing ? "Show password" : "Hide password"
    );
});

// ==========================================
// AXION AUTHENTICATION - BACKEND CONNECTION
// ==========================================

const AUTH_TOKEN_KEY = "axion-auth-token";
const AUTH_USER_KEY = "axion-auth-user";

// ==========================================
// AXION AUTHENTICATION HEADERS
// ==========================================

function getAuthHeaders(extraHeaders = {}) {

    const token = localStorage.getItem(AUTH_TOKEN_KEY);

    if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
    }

    return {
        ...extraHeaders,
        "Authorization": `Bearer ${token}`
    };

}

authForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    authError.textContent = "";

    const email = document.getElementById("auth-email").value.trim();
    const password = document.getElementById("auth-password").value;

    const name = document.getElementById("auth-name").value.trim();

    const confirmPassword =
        document.getElementById("auth-confirm-password").value;

    // ======================================
    // REGISTRATION
    // ======================================

    if (isRegistering) {

        if (password !== confirmPassword) {
            authError.textContent = "Passwords do not match.";
            return;
        }

        authSubmitBtn.disabled = true;
        authSubmitBtn.textContent = "Creating Account...";

        try {

            const response = await fetch(`${API_URL}/auth/register`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name: name,
                    email: email,
                    password: password
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Registration failed.");
            }

            axionToast(
    "Your AXION account has been created successfully. You can now sign in.",
    "success",
    "Account Created"
);

            authToggleBtn.click();

            document.getElementById("auth-email").value = email;

        } catch (error) {

            authError.textContent = error.message;

        } finally {

            authSubmitBtn.disabled = false;

            authSubmitBtn.textContent = isRegistering
                ? "Create Account"
                : "Sign In";

        }

        return;
    }

    // ======================================
    // LOGIN
    // ======================================

    authSubmitBtn.disabled = true;
    authSubmitBtn.textContent = "Signing In...";

    try {

        const response = await fetch(`${API_URL}/auth/login`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email: email,
                password: password
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Login failed.");
        }

        // SAVE AUTHENTICATION DETAILS

        localStorage.setItem(AUTH_TOKEN_KEY, data.access_token);

        localStorage.setItem(
            AUTH_USER_KEY,
            JSON.stringify(data.user)
        );

        axionToast(
    `Welcome back, ${data.user.name}.`,
    "success",
    "Welcome to AXION"
);

// Hide authentication screen
document.getElementById("auth-screen").classList.add("hidden");

// Show AXION workspace
document.querySelector(".app-container").style.display = "flex";

// Load authenticated user's workspace
await loadConversations();

restoreOfflineDraft();



loadAccountMemories();
loadProfile();
loadSettings();
updateWelcomeGreeting();

// Clear authentication form
authForm.reset();

console.log("AXION authentication successful.");
console.log("Authenticated user:", data.user);

    } catch (error) {

        authError.textContent = error.message;

    } finally {

        authSubmitBtn.disabled = false;

        authSubmitBtn.textContent = "Sign In";

    }

});

// ==========================================
// LOAD ACCOUNT-SPECIFIC MEMORIES
// ==========================================

function loadAccountMemories() {

    try {

        memories = JSON.parse(
            localStorage.getItem(
                getAccountStorageKey("axion-memories")
            ) || "[]"
        );

    } catch (error) {

        console.error("Could not load account memories:", error);
        memories = [];

    }

    renderMemories();

}


// ==========================================
// AXION AUTHENTICATION RESTORATION
// ==========================================

async function initializeAuthentication() {

    const authScreen = document.getElementById("auth-screen");
    const appContainer = document.querySelector(".app-container");

    const token = localStorage.getItem(AUTH_TOKEN_KEY);

    // No saved token: show login screen
    if (!token) {

        appContainer.style.display = "none";
        authScreen.classList.remove("hidden");

        return;
    }

    try {

        // Verify saved token with backend
        const response = await fetch(`${API_URL}/auth/me`, {
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error("Your session has expired.");
        }

        const user = await response.json();

        // Refresh authenticated user information
        localStorage.setItem(
            AUTH_USER_KEY,
            JSON.stringify(user)
        );

        // Restore workspace
        authScreen.classList.add("hidden");
        appContainer.style.display = "flex";

        // Restore user's conversations
        await loadConversations();

        // Restore this account's offline draft
restoreOfflineDraft();

        // Restore personal workspace information
        

loadAccountMemories();
loadProfile();
loadSettings();
updateWelcomeGreeting();

        console.log("AXION session restored:", user);

    } catch (error) {

        console.error("Authentication restoration failed:", error);

        // Remove invalid credentials
        sessionStorage.removeItem(getAccountStorageKey("axion_session_id"));

localStorage.removeItem(AUTH_TOKEN_KEY);
localStorage.removeItem(AUTH_USER_KEY);

        appContainer.style.display = "none";
        authScreen.classList.remove("hidden");

    }

}

// Start authentication restoration
initializeAuthentication();

// ==========================================
// AXION LOGOUT
// ==========================================


const logoutBtn = document.getElementById("logout-btn");

logoutBtn?.addEventListener("click", async () => {

    const confirmLogout = await axionConfirm({
        title: "Sign out of AXION?",
        message: "You're about to sign out of your account. Your conversations and saved data will remain securely stored.",
        confirmText: "Sign Out",
        cancelText: "Stay Signed In",
        icon: "⇥"
    });

    if (!confirmLogout) return;

    sessionStorage.removeItem(
        getAccountStorageKey("axion_session_id")
    );

    chatArea.innerHTML = "";
    messageInput.value = "";
    memories = [];

    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);

    document.querySelector(".app-container").style.display = "none";
    document.getElementById("auth-screen").classList.remove("hidden");

    authForm.reset();
    authError.textContent = "";

    if (isRegistering) authToggleBtn.click();

    axionToast(
    "You have successfully signed out of your AXION account.",
    "success",
    "Signed Out"
);

});



// ==========================================
// SIDEBAR TOGGLE
// ==========================================

const sidebar = document.querySelector(".sidebar");
const sidebarToggle = document.getElementById("mobile-menu-btn");

const SIDEBAR_STORAGE_KEY = getAccountStorageKey("axion_sidebar_collapsed");

function isMobileSidebar() {
    return window.innerWidth <= 768;
}

// Restore desktop preference — collapsed by default
const savedSidebarPreference = localStorage.getItem(SIDEBAR_STORAGE_KEY);

if (!isMobileSidebar()) {
    if (
        savedSidebarPreference === null ||
        savedSidebarPreference === "true"
    ) {
        sidebar.classList.add("collapsed");
    }
}

// Update toggle icon
function updateSidebarToggle() {

    if (isMobileSidebar()) {
        sidebarToggle.innerHTML = `
            <svg width="22" height="22" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" stroke-width="1.8"
                stroke-linecap="round">
                <path d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
        `;
        return;
    }

    sidebarToggle.innerHTML = `
        <svg width="22" height="22" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" stroke-width="1.8"
            stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="4" width="18" height="16" rx="3"/>
            <path d="M9 4v16"/>
            ${sidebar.classList.contains("collapsed")
                ? '<path d="m14 9 3 3-3 3"/>'
                : '<path d="m17 9-3 3 3 3"/>'}
        </svg>
    `;
}

updateSidebarToggle();

// Handle sidebar toggle
sidebarToggle.addEventListener("click", () => {

    if (isMobileSidebar()) {

        // Keep existing mobile menu behaviour
        sidebar.classList.toggle("active");

    } else {

        // Desktop collapse
        const isCollapsed = sidebar.classList.toggle("collapsed");

        localStorage.setItem(
            SIDEBAR_STORAGE_KEY,
            isCollapsed
        );

    }

    updateSidebarToggle();
});

// Update icon when screen size changes
window.addEventListener("resize", updateSidebarToggle);
