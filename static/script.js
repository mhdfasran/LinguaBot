// ================= CURRENT MODE =================

let currentMode = "conversation";
function setMode(mode){

    currentMode = mode;

    let badge =
        document.getElementById(
            "current-mode-badge"
        );

    if(mode === "conversation"){

        badge.innerHTML =
            "💬 Conversation";

    }

    else if(mode === "grammar"){

        badge.innerHTML =
            "📝 Grammar Correction";

    }

    else if(mode === "vocabulary"){

        badge.innerHTML =
            "📚 Vocabulary Suggestions";

    }

}

// ================= THEME TOGGLE =================

let themeButton =
    document.getElementById("theme-toggle");

themeButton.addEventListener("click", () => {

    document.body.classList.toggle("dark-mode");

    if(document.body.classList.contains("dark-mode")){

        themeButton.innerHTML = "☀️";

    }
    else{

        themeButton.innerHTML = "🌙";

    }

});

// ================= CHAT DATABASE =================

let chats = [];

// Current Active Chat

let currentChatId = null;

// ================= SAVE CHATS =================

function saveChats(){

    let email =
        document.body.dataset.email;

    localStorage.setItem(

        "linguabot_chats_" + email,

        JSON.stringify(chats)

    );
}

// ================= CREATE NEW CHAT =================

function createNewChat(){

    let newChat = {

    id: Date.now(),

    title: "New Chat",

    messages: [],

    pinned: false

};

    chats.unshift(newChat);

    currentChatId = newChat.id;

    saveChats();

    loadSidebar();

    renderMessages();

}

function createChatItem(chat){

    return `

        <div class="chat-item">

            <span class="chat-title">

                ${chat.title}

            </span>

            <div class="menu-container">

                <button
                    class="menu-btn"
                    onclick="toggleMenu(event, this)"
                >
                    ⋮
                </button>

                <div class="dropdown-menu">

                    <div onclick="renameChat(${chat.id})">

                        Rename

                    </div>

                    <div onclick="pinChat(${chat.id})">

                        ${chat.pinned ? "Unpin Chat" : "Pin Chat"}

                    </div>

                    <div
                        class="delete-option"
                        onclick="deleteChat(${chat.id})"
                    >

                        Delete Chat

                    </div>

                </div>

            </div>

        </div>

    `;

}

function loadChats(){

    let email =
        document.body.dataset.email;

    let savedChats = localStorage.getItem(

        "linguabot_chats_" + email

    );

    if(savedChats){

        chats = JSON.parse(savedChats);

    }else{

        chats = [];
    }
}

// ================= LOAD SIDEBAR =================

function loadSidebar(){

    let historyList =
        document.getElementById("history-list");

    historyList.innerHTML = "";

    let pinnedChats =
        chats.filter(chat => chat.pinned);

    let recentChats =
        chats.filter(chat => !chat.pinned);

    // ================= PINNED CHATS =================

    if(pinnedChats.length > 0){

        historyList.innerHTML += `
            <div class="history-title">
                📌 Pinned Chats
            </div>
        `;

        pinnedChats.forEach(chat => {

            historyList.innerHTML += `
                <div class="chat-item" data-id="${chat.id}">

                    <span class="chat-title">
                        ${chat.title}
                    </span>

                    <div class="menu-container">

                        <button
                            class="menu-btn"
                            onclick="toggleMenu(event, this)"
                        >
                            ⋮
                        </button>

                        <div class="dropdown-menu">

                            <div onclick="renameChat(${chat.id})">
                                Rename
                            </div>

                            <div onclick="pinChat(${chat.id})">
                                Unpin Chat
                            </div>

                            <div
                                class="delete-option"
                                onclick="deleteChat(${chat.id})"
                            >
                                Delete Chat
                            </div>

                        </div>

                    </div>

                </div>
            `;

        });

        historyList.innerHTML += "<hr>";

    }

    // ================= RECENT CHATS =================

    if(recentChats.length > 0){

        historyList.innerHTML += `
            <div class="history-title">
                Recent Chats
            </div>
        `;

        recentChats.forEach(chat => {

            historyList.innerHTML += `
                <div class="chat-item" data-id="${chat.id}">

                    <span class="chat-title">
                        ${chat.title}
                    </span>

                    <div class="menu-container">

                        <button
                            class="menu-btn"
                            onclick="toggleMenu(event, this)"
                        >
                            ⋮
                        </button>

                        <div class="dropdown-menu">

                            <div onclick="renameChat(${chat.id})">
                                Rename
                            </div>

                            <div onclick="pinChat(${chat.id})">
                                Pin Chat
                            </div>

                            <div
                                class="delete-option"
                                onclick="deleteChat(${chat.id})"
                            >
                                Delete Chat
                            </div>

                        </div>

                    </div>

                </div>
            `;

        });

    }

    // ================= CLICK EVENT =================

    document.querySelectorAll(".chat-item")
    .forEach(item => {

        item.addEventListener("click", function(){

            let chatId =
                Number(this.dataset.id);

            openChat(chatId);

        });

    });

}

    // CLICK EVENTS

    document.querySelectorAll(".chat-item")
    .forEach(item => {

        item.addEventListener("click", function(){

            let title =
                this.querySelector(".chat-title")
                .innerText;

            let chat =
                chats.find(c => c.title === title);

            if(chat){

                openChat(chat.id);

            }

        });

    });


// ================= OPEN CHAT =================

function openChat(chatId){

    currentChatId = chatId;

    document.querySelectorAll(".chat-item")
    .forEach(item => {

        item.classList.remove("active");

    });

    renderMessages();
}

// ================= RENDER MESSAGES =================

function renderMessages(){

    let chatBox =
        document.getElementById("chat-box");

    chatBox.innerHTML = "";

    // Find active chat

    let activeChat = chats.find(
        chat => Number(chat.id) === Number(currentChatId)
    );

    if(!activeChat){
        return;
    }

    // Render all messages

    activeChat.messages.forEach(msg => {

        if(msg.role === "user"){

            chatBox.innerHTML += `

                <div class="user-message">

                    ${msg.text}

                </div>

            `;

        }
        else{

            chatBox.innerHTML += `

                <div class="bot-message">

                    ${msg.text}

                </div>

            `;

        }

    });

    // Scroll bottom

    chatBox.scrollTop =
        chatBox.scrollHeight;

}

// ================= SEND MESSAGE =================

function sendMessage(){

    let input =
        document.getElementById("user-input");

    let message =
        input.value.trim();

    if(message === ""){
        return;
    }

    // Auto Create First Chat

    if(currentChatId === null){

        createNewChat();

    }

    // Active Chat

    let activeChat = chats.find(
        chat => Number(chat.id) === Number(currentChatId)
    );

    // Auto Rename From First Message

    if(activeChat.messages.length === 0){

        activeChat.title =
            message.substring(0, 25);

    }

    // Save User Message

    activeChat.messages.push({

        role:"user",

        text:message

    });

    saveChats();

    loadSidebar();

    renderMessages();

    // Clear Input

    input.value = "";

    // ================= TYPING ANIMATION =================

    let chatBox =
        document.getElementById("chat-box");

    chatBox.innerHTML += `

        <div class="typing" id="typing">

            <span></span>
            <span></span>
            <span></span>

        </div>

    `;

    chatBox.scrollTop =
        chatBox.scrollHeight;

if(currentMode === "grammar"){

    let count =

        Number(
            localStorage.getItem(
                "grammar_usage"
            ) || 0
        );

    localStorage.setItem(

        "grammar_usage",

        count + 1

    );
}

if(currentMode === "vocabulary"){

    let count =

        Number(
            localStorage.getItem(
                "vocab_usage"
            ) || 0
        );

    localStorage.setItem(

        "vocab_usage",

        count + 1

    );
}

    // ================= FETCH BOT REPLY =================

    fetch("/chat", {

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body: JSON.stringify({

    message: message,

    mode: currentMode

})

    })

    .then(response => response.json())

    .then(data => {

    let typing =
        document.getElementById("typing");

    if(typing){
        typing.remove();
    }

    typeBotMessage(data.reply, activeChat);

})

    .catch(error => {

        console.log(error);

    });

}

function typeBotMessage(text, activeChat){

    let chatBox =
        document.getElementById("chat-box");

    let botDiv =
        document.createElement("div");

    botDiv.className =
        "bot-message";

    chatBox.appendChild(botDiv);

    let index = 0;

    let interval = setInterval(() => {

        botDiv.innerHTML += text.charAt(index);

        index++;

        chatBox.scrollTop =
            chatBox.scrollHeight;

        if(index >= text.length){

            clearInterval(interval);

            activeChat.messages.push({

                role:"bot",

                text:text

            });

            saveChats();

        }

    }, 20);

}

// ================= DELETE CHAT =================

function deleteChat(chatId){

    chatId = Number(chatId);

    chats = chats.filter(
        chat => Number(chat.id) !== chatId
    );

    // Clear Screen If Current Chat Deleted

    if(Number(currentChatId) === chatId){

        currentChatId = null;

        document.getElementById("chat-box").innerHTML = "";

    }

    saveChats();

    loadSidebar();

}

// ================= RENAME CHAT =================

function renameChat(chatId){

    chatId = Number(chatId);

    let newName =
        prompt("Enter new chat name:");

    if(!newName){
        return;
    }

    let activeChat = chats.find(
        chat => Number(chat.id) === chatId
    );

    if(activeChat){

        activeChat.title = newName;

        saveChats();

        loadSidebar();

    }

}

// ================= PIN CHAT =================

function pinChat(chatId){

    chatId = Number(chatId);

    let chat = chats.find(
        chat => Number(chat.id) === chatId
    );

    if(!chat){
        return;
    }

    chat.pinned = !chat.pinned;

    saveChats();

    loadSidebar();

}

// ================= TOGGLE MENU =================

function toggleMenu(event, button){

    event.stopPropagation();

    let menu =
        button.nextElementSibling;

    // Close Other Menus

    document.querySelectorAll(".dropdown-menu")
    .forEach(item => {

        if(item !== menu){

            item.style.display = "none";

        }

    });

    // Toggle Current Menu

    menu.style.display =
        menu.style.display === "block"
        ? "none"
        : "block";

}

// ================= CLOSE MENU =================

window.addEventListener("click", () => {

    document.querySelectorAll(".dropdown-menu")
    .forEach(menu => {

        menu.style.display = "none";

    });

});

// ================= ENTER KEY =================

document.getElementById("user-input")
.addEventListener("keypress", function(event){

    if(event.key === "Enter"){

        sendMessage();

    }

});

// ================= INITIAL LOAD =================

window.onload = function(){

    loadChats();

    loadSidebar();

    if(chats.length > 0){

        currentChatId = chats[0].id;

        renderMessages();

    }

};

function openLoginModal() {

    document.getElementById("login-modal").style.display = "block";
}

function closeLoginModal() {

    document.getElementById("login-modal").style.display = "none";
}

function toggleUserMenu(){

    let menu = document.getElementById("user-menu");

    if(menu.style.display === "block"){

        menu.style.display = "none";

    }else{

        menu.style.display = "block";
    }
}

function openSettingsModal(){

    document.getElementById(
        "settings-modal"
    ).style.display = "block";
}

function closeSettingsModal(){

    document.getElementById(
        "settings-modal"
    ).style.display = "none";
}

function openDashboardModal(){

    document.getElementById(
        "dashboard-modal"
    ).style.display = "block";

    updateDashboard();
}

function closeDashboardModal(){

    document.getElementById(
        "dashboard-modal"
    ).style.display = "none";
}

function updateDashboard(){

    let totalChats =
        chats.length;

    let totalMessages = 0;

    chats.forEach(chat => {

        totalMessages +=
            chat.messages.length;

    });

    document.getElementById(
        "total-chats"
    ).innerText = totalChats;

    document.getElementById(
        "message-count"
    ).innerText = totalMessages;

    let grammarUsage =
        localStorage.getItem(
            "grammar_usage"
        ) || 0;

    let vocabUsage =
        localStorage.getItem(
            "vocab_usage"
        ) || 0;

    document.getElementById(
        "grammar-count"
    ).innerText = grammarUsage;

    document.getElementById(
        "vocab-count"
    ).innerText = vocabUsage;

    let score =

        totalChats +
        Number(grammarUsage) +
        Number(vocabUsage);

    let level = "Beginner";

    if(score > 20){

        level = "Intermediate";
    }

    if(score > 50){

        level = "Advanced";
    }

    document.getElementById(
        "user-level"
    ).innerText = level;

    let progress =

        Math.min(score * 2, 100);

    document.getElementById(
        "progress-fill"
    ).style.width = progress + "%";
}

function startVoice(){

    let micBtn =
        document.querySelector(".voice-btn");

    let status =
        document.getElementById(
            "voice-status"
        );

    micBtn.innerHTML = "🔴";

    micBtn.classList.add(
        "listening"
    );

    status.innerHTML =
        "🎤 Listening...";

    const recognition =
        new webkitSpeechRecognition();

    recognition.lang = "en-US";

    recognition.continuous = false;

    recognition.interimResults = false;

    recognition.start();

    recognition.onresult = function(event){

        let transcript =
            event.results[0][0].transcript;

        document.getElementById(
            "user-input"
        ).value = transcript;

        status.innerHTML =
            "✅ Voice Captured";

        sendMessage();
    };

    recognition.onerror = function(event){

        status.innerHTML =
            "❌ Voice Error";

        alert(
            "Voice Error: " +
            event.error
        );
    };

    recognition.onend = function(){

        micBtn.innerHTML = "🎤";

        micBtn.classList.remove(
            "listening"
        );

        setTimeout(() => {

            status.innerHTML = "";

        }, 1500);
    };
}




