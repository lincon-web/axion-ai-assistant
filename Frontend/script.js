// ==========================================
// AXION AI PERSONAL ASSISTANT
// FRONTEND VERSION 1.0
// ==========================================

const API_URL = "https://axion-ai-backend-xitn.onrender.com";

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

let sessionId = sessionStorage.getItem("axion_session_id");

let isLoading = false;

// ==========================================
// AXION OFFLINE MESSAGE PROTECTION
// ==========================================

const DRAFT_STORAGE_KEY = "axion-offline-draft";

// Save message locally
function saveOfflineDraft(message) {

    localStorage.setItem(
        DRAFT_STORAGE_KEY,
        message
    );

}

// Restore saved message
function restoreOfflineDraft() {

    const savedDraft = localStorage.getItem(
        DRAFT_STORAGE_KEY
    );

    if (savedDraft && messageInput) {

        messageInput.value = savedDraft;

        messageInput.style.height = "auto";

        messageInput.style.height =
            `${messageInput.scrollHeight}px`;

    }

}

// Restore draft when AXION opens
restoreOfflineDraft();


// ==========================================
// SESSION MANAGEMENT
// ==========================================
function createNewSession() {

    sessionId = null;

    sessionStorage.removeItem("axion_session_id");

    chatArea.innerHTML = "";

    chatArea.appendChild(welcomeScreen);

    welcomeScreen.style.display = "block";

    

    renderConversationList();

    messageInput.focus();

}

// ==========================================
// DISPLAY CHAT MESSAGES
// ==========================================

function addMessage(role, content) {

    const messageContainer = document.createElement("div");
    messageContainer.classList.add("message", role);

    const avatar = document.createElement("div");
    avatar.classList.add("message-avatar");
    avatar.textContent = role === "user" ? "L" : "✦";

    const messageContent = document.createElement("div");
    messageContent.classList.add("message-content");

    const sender = document.createElement("span");
    sender.classList.add("message-sender");
    sender.textContent = role === "user" ? "You" : "AXION";

    const messageText = document.createElement("div");

    if (role === "assistant") {

        messageText.classList.add("message-body");

        messageText.innerHTML = renderMarkdown(content);

    } else {

        messageText.classList.add("message-body");
        messageText.textContent = content;

    }

    messageContent.appendChild(sender);
    messageContent.appendChild(messageText);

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

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
    message: message,
    session_id: sessionId,

    profile: JSON.parse(
        localStorage.getItem("axion-profile") || "{}"
    ),

    memories: JSON.parse(
        localStorage.getItem("axion-memories") || "[]"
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
                        "axion_session_id",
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
localStorage.removeItem(DRAFT_STORAGE_KEY);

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
        localStorage.getItem("axion-settings") || "{}"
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
// AXION SETTINGS
// ==========================================

const settingsBtn = document.getElementById("settings-btn");
const settingsOverlay = document.getElementById("settings-overlay");
const closeSettings = document.getElementById("close-settings");
const saveSettings = document.getElementById("save-settings");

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

});


// Close settings

closeSettings.addEventListener("click", () => {

    settingsOverlay.classList.remove("active");

});

settingsOverlay.addEventListener("click", (event) => {

    if (event.target === settingsOverlay) {
        settingsOverlay.classList.remove("active");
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
        localStorage.getItem("axion-settings") || "{}"
    );

    workspaceInput.value = settings.workspaceName || "My Workspace";

    enterToggle.checked = settings.enterToSend !== false;

    compactToggle.checked = settings.compactMode || false;

    selectedColor = settings.color || "cyan";
    selectedTheme = settings.theme || "dark";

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

    localStorage.setItem(
        "axion-settings",
        JSON.stringify(settings)
    );

    applySettings();

    settingsOverlay.classList.remove("active");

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

        const response = await fetch(`${API_URL}/conversations`);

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

    const newTitle = prompt(
        "Enter a new conversation title:",
        currentTitle
    );

    if (newTitle === null) return;

    const trimmedTitle = newTitle.trim();

    if (!trimmedTitle) {
        alert("Conversation title cannot be empty.");
        return;
    }

    if (trimmedTitle.length > 255) {
        alert("Title cannot exceed 255 characters.");
        return;
    }

    if (trimmedTitle === currentTitle) return;

    try {

        const response = await fetch(
            `${API_URL}/conversations/${id}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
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

        console.log("Conversation renamed:", data.title);

    } catch (error) {

        alert("Rename failed: " + error.message);
        console.error(error);

    }

}


// ==========================================
// OPEN PREVIOUS CONVERSATION
// ==========================================

async function openConversation(id) {

    try {

        const response = await fetch(
            `${API_URL}/chat/history/${id}`
        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.detail || "Could not retrieve conversation."
            );

        }


        sessionId = id;

        sessionStorage.setItem("axion_session_id", id);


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

        alert("Unable to open conversation: " + error.message);

        console.error(error);

    }

}


// ==========================================
// DELETE CONVERSATION
// ==========================================

async function deleteConversation(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this conversation?"
    );

    if (!confirmed) return;


    try {

        const response = await fetch(
            `${API_URL}/chat/clear/${id}`,
            {
                method: "DELETE"
            }
        );


        if (!response.ok) {

            const data = await response.json();

            throw new Error(
                data.detail || "Deletion failed."
            );

        }


        if (sessionId === id) {

            createNewSession();

        }


        await loadConversations();


    } catch (error) {

        alert("Could not delete conversation: " + error.message);

    }

}


// ==========================================
// INITIALIZE CONVERSATION HISTORY
// ==========================================

loadConversations();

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
    localStorage.getItem("axion-memories") || "[]"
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

    localStorage.setItem(
        "axion-memories",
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
        alert("Please enter something to remember.");
        return;
    }

    if (category === "Custom") {
        category = customMemoryCategory.value.trim();

        if (!category) {
            alert("Please enter a custom category.");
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

});


// CLOSE PROFILE

closeProfile.addEventListener("click", () => {

    profileOverlay.classList.remove("active");

});


// LOAD PROFILE

function loadProfile() {

    const profile = JSON.parse(
        localStorage.getItem("axion-profile") || "{}"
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

    localStorage.setItem(
        "axion-profile",
        JSON.stringify(profile)
    );

    alert("Your profile has been saved successfully!");

    profileOverlay.classList.remove("active");

});


// LOAD PROFILE ON STARTUP

loadProfile();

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

        alert("There is no conversation to copy.");

        return;

    }

    const conversation = Array.from(messages).map(message => {

        const sender = message.querySelector(".message-sender").textContent;

        const content = message.querySelector(".message-body")?.innerText || "";

        return `${sender}: ${content}`;

    }).join("\n\n");

    try {

        await navigator.clipboard.writeText(conversation);

        alert("Conversation copied successfully!");

    } catch (error) {

        alert("Could not copy conversation. Check browser permissions.");

    }

    chatDropdown.classList.remove("active");

});


// EXPORT CONVERSATION

document.getElementById("export-chat").addEventListener("click", () => {

    const messages = chatArea.querySelectorAll(".message");

    if (messages.length === 0) {

        alert("There is no conversation to export.");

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

    link.click();

    URL.revokeObjectURL(url);

    chatDropdown.classList.remove("active");

});


// CLEAR CURRENT CONVERSATION

document.getElementById("clear-chat").addEventListener("click", async () => {

    if (!confirm("Clear this conversation?")) return;

    if (sessionId) {

        try {

            const response = await fetch(
                `${API_URL}/chat/clear/${sessionId}`,
                { method: "DELETE" }
            );

            if (!response.ok) {

                throw new Error("Backend could not clear the conversation.");

            }

        } catch (error) {

            alert(error.message);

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


// ABOUT AXION

document.getElementById("about-void").addEventListener("click", () => {

    alert(
        "AXION AI PERSONAL ASSISTANT\n\n" +
        "Version 1.0\n\n" +
        "Intelligence. Beyond Boundaries.\n\n" +
        "Your intelligent personal AI assistant.\n\n" +
        "Built with Python, FastAPI, JavaScript and Groq AI."
    );

    chatDropdown.classList.remove("active");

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
        localStorage.getItem("axion-profile") || "{}"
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

// ==========================================
// AXION AUTHENTICATION - BACKEND CONNECTION
// ==========================================

const AUTH_TOKEN_KEY = "axion-auth-token";
const AUTH_USER_KEY = "axion-auth-user";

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

            alert("Your AXION account has been created successfully!");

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

        alert(`Welcome to AXION, ${data.user.name}!`);

// Hide authentication screen
document.getElementById("auth-screen").classList.add("hidden");

// Show AXION workspace
document.querySelector(".app-container").style.display = "flex";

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
// AXION LOGOUT
// ==========================================

const logoutBtn = document.getElementById("logout-btn");

logoutBtn?.addEventListener("click", () => {

    const confirmLogout = confirm(
        "Are you sure you want to sign out of AXION?"
    );

    if (!confirmLogout) return;

    // Remove authentication credentials
    localStorage.removeItem("axion-auth-token");
    localStorage.removeItem("axion-auth-user");

    // Clear current conversation session
    sessionStorage.removeItem("axion_session_id");

    // Return to authentication screen
    document.querySelector(".app-container").style.display = "none";

    document.getElementById("auth-screen").classList.remove("hidden");

    // Reset authentication form
    authForm.reset();

    authError.textContent = "";

    if (isRegistering) {
        authToggleBtn.click();
    }

    console.log("User successfully signed out.");

});