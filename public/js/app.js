// Global variables
let socket = null;
let currentUser = null;
let currentRoom = null;
let typingTimeout = null;
let onlineUsers = new Set();

// API Base URL
const API_URL = window.location.origin;

// Check for existing session on load
window.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (token) {
        initializeApp(token);
    }
});

// Authentication Functions
async function login() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    if (!email || !password) {
        showError('Please fill in all fields');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        localStorage.setItem('token', data.token);
        initializeApp(data.token);
    } catch (error) {
        showError(error.message);
    }
}

async function register() {
    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;

    if (!username || !email || !password) {
        showError('Please fill in all fields');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        localStorage.setItem('token', data.token);
        initializeApp(data.token);
    } catch (error) {
        showError(error.message);
    }
}

function logout() {
    if (socket) {
        socket.disconnect();
    }
    localStorage.removeItem('token');
    currentUser = null;
    currentRoom = null;
    document.getElementById('auth-section').classList.remove('hidden');
    document.getElementById('chat-section').classList.add('hidden');
    showLogin();
}

function showLogin() {
    document.getElementById('login-form').classList.remove('hidden');
    document.getElementById('register-form').classList.add('hidden');
    document.getElementById('auth-error').classList.add('hidden');
}

function showRegister() {
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('register-form').classList.remove('hidden');
    document.getElementById('auth-error').classList.add('hidden');
}

function showError(message) {
    const errorDiv = document.getElementById('auth-error');
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
}

// Initialize App
async function initializeApp(token) {
    try {
        // Fetch current user
        const response = await fetch(`${API_URL}/api/auth/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
            throw new Error('Session expired');
        }

        currentUser = await response.json();

        // Update UI
        document.getElementById('user-name').textContent = currentUser.username;
        document.getElementById('user-avatar').src = currentUser.avatar;
        document.getElementById('auth-section').classList.add('hidden');
        document.getElementById('chat-section').classList.remove('hidden');

        // Initialize Socket.IO
        initializeSocket(token);

        // Load rooms
        loadRooms();

        // Load all users
        loadAllUsers();
    } catch (error) {
        console.error('Initialization error:', error);
        logout();
    }
}

// Socket.IO Functions
function initializeSocket(token) {
    socket = io(API_URL, {
        auth: { token }
    });

    socket.on('connect', () => {
        console.log('✅ Connected to server');
        
        // Join all user rooms
        if (currentUser) {
            loadRooms().then(rooms => {
                const roomIds = rooms.map(r => r._id);
                socket.emit('joinRooms', roomIds);
            });
        }
    });

    socket.on('disconnect', () => {
        console.log('❌ Disconnected from server');
    });

    socket.on('newMessage', (message) => {
        if (currentRoom && message.room === currentRoom._id) {
            appendMessage(message);
        }
        updateRoomsList();
    });

    socket.on('userTyping', (data) => {
        if (currentRoom && data.roomId === currentRoom._id) {
            showTypingIndicator(data.username);
        }
    });

    socket.on('userStoppedTyping', (data) => {
        if (currentRoom && data.roomId === currentRoom._id) {
            hideTypingIndicator();
        }
    });

    socket.on('userStatusChange', (data) => {
        if (data.status === 'online') {
            onlineUsers.add(data.userId);
        } else {
            onlineUsers.delete(data.userId);
        }
        updateUserStatus(data.userId, data.status);
    });

    socket.on('onlineUsers', (users) => {
        onlineUsers = new Set(users);
        updateAllUserStatuses();
    });

    socket.on('error', (error) => {
        console.error('Socket error:', error);
    });
}

// Room Functions
async function loadRooms() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/api/rooms`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const rooms = await response.json();
        displayRooms(rooms);
        return rooms;
    } catch (error) {
        console.error('Error loading rooms:', error);
        return [];
    }
}

function displayRooms(rooms) {
    const roomsList = document.getElementById('rooms-list');
    roomsList.innerHTML = '';

    if (rooms.length === 0) {
        roomsList.innerHTML = '<div class="p-4 text-center text-gray-500">No chats yet. Start a new chat!</div>';
        return;
    }

    rooms.forEach(room => {
        const roomElement = createRoomElement(room);
        roomsList.appendChild(roomElement);
    });
}

function createRoomElement(room) {
    const div = document.createElement('div');
    div.className = 'p-4 hover:bg-gray-50 cursor-pointer border-b transition';
    div.onclick = () => openRoom(room);

    let displayName = room.name;
    let avatar = room.avatar;
    let isOnline = false;

    // For private chats, show the other user's info
    if (room.roomType === 'private') {
        const otherUser = room.members.find(m => m._id !== currentUser._id);
        if (otherUser) {
            displayName = otherUser.username;
            avatar = otherUser.avatar;
            isOnline = onlineUsers.has(otherUser._id);
        }
    }

    const statusIndicator = isOnline ? 
        '<div class="online-indicator absolute bottom-0 right-0"></div>' :
        '<div class="offline-indicator absolute bottom-0 right-0"></div>';

    div.innerHTML = `
        <div class="flex items-center space-x-3">
            <div class="relative">
                <img src="${avatar}" alt="Avatar" class="w-12 h-12 rounded-full">
                ${room.roomType === 'private' ? statusIndicator : ''}
            </div>
            <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between">
                    <h4 class="font-semibold text-gray-800 truncate">${displayName}</h4>
                    <span class="text-xs text-gray-500">${formatTime(room.lastMessage)}</span>
                </div>
                <p class="text-sm text-gray-600 truncate">${room.roomType === 'group' ? `${room.members.length} members` : isOnline ? 'Online' : 'Offline'}</p>
            </div>
        </div>
    `;

    return div;
}

async function openRoom(room) {
    currentRoom = room;

    let displayName = room.name;
    let avatar = room.avatar;
    let statusText = '';

    if (room.roomType === 'private') {
        const otherUser = room.members.find(m => m._id !== currentUser._id);
        if (otherUser) {
            displayName = otherUser.username;
            avatar = otherUser.avatar;
            statusText = onlineUsers.has(otherUser._id) ? 'Online' : 'Offline';
        }
    } else {
        statusText = `${room.members.length} members`;
    }

    document.getElementById('chat-name').textContent = displayName;
    document.getElementById('chat-avatar').src = avatar;
    document.getElementById('chat-status').textContent = statusText;

    // Join room
    socket.emit('joinRoom', room._id);

    // Load messages
    await loadMessages(room._id);
}

async function loadMessages(roomId) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/api/messages/${roomId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const messages = await response.json();
        displayMessages(messages);
    } catch (error) {
        console.error('Error loading messages:', error);
    }
}

function displayMessages(messages) {
    const container = document.getElementById('messages-container');
    container.innerHTML = '';

    messages.forEach(message => {
        appendMessage(message);
    });

    scrollToBottom();
}

function appendMessage(message) {
    const container = document.getElementById('messages-container');
    const isOwnMessage = message.sender._id === currentUser._id;

    const messageDiv = document.createElement('div');
    messageDiv.className = `flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`;

    const bubbleClass = isOwnMessage 
        ? 'bg-purple-600 text-white' 
        : 'bg-white text-gray-800 border border-gray-200';

    messageDiv.innerHTML = `
        <div class="message-bubble">
            ${!isOwnMessage ? `<p class="text-xs text-purple-600 font-semibold mb-1">${message.sender.username}</p>` : ''}
            <div class="${bubbleClass} rounded-2xl px-4 py-2">
                <p class="break-words">${escapeHtml(message.content)}</p>
                <p class="text-xs ${isOwnMessage ? 'text-purple-200' : 'text-gray-500'} mt-1">${formatTime(message.createdAt)}</p>
            </div>
        </div>
    `;

    container.appendChild(messageDiv);
    scrollToBottom();
}

// Message Functions
function handleMessageInput(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

let isTyping = false;
function handleTyping() {
    if (!currentRoom) return;

    if (!isTyping) {
        isTyping = true;
        socket.emit('typing', { roomId: currentRoom._id });
    }

    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
        isTyping = false;
        socket.emit('stopTyping', { roomId: currentRoom._id });
    }, 1000);
}

async function sendMessage() {
    const input = document.getElementById('message-input');
    const content = input.value.trim();

    if (!content || !currentRoom) return;

    const messageData = {
        roomId: currentRoom._id,
        content,
        messageType: 'text'
    };

    socket.emit('sendMessage', messageData);
    input.value = '';

    // Stop typing indicator
    if (isTyping) {
        isTyping = false;
        socket.emit('stopTyping', { roomId: currentRoom._id });
    }
}

function showTypingIndicator(username) {
    const indicator = document.getElementById('typing-indicator');
    const usernameSpan = document.getElementById('typing-username');
    usernameSpan.textContent = username;
    indicator.classList.remove('hidden');
}

function hideTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    indicator.classList.add('hidden');
}

// New Chat Modal Functions
function showNewChatModal() {
    document.getElementById('newChatModal').classList.remove('hidden');
    loadAllUsers();
}

function closeNewChatModal() {
    document.getElementById('newChatModal').classList.add('hidden');
    document.getElementById('modal-search').value = '';
    document.getElementById('users-search-results').innerHTML = '';
}

async function loadAllUsers() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/api/users`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const users = await response.json();
        displayUsersForChat(users);
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

async function searchUsersForChat() {
    const query = document.getElementById('modal-search').value.trim();

    if (!query) {
        loadAllUsers();
        return;
    }

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/api/users/search?query=${encodeURIComponent(query)}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const users = await response.json();
        displayUsersForChat(users);
    } catch (error) {
        console.error('Error searching users:', error);
    }
}

function displayUsersForChat(users) {
    const container = document.getElementById('users-search-results');
    container.innerHTML = '';

    if (users.length === 0) {
        container.innerHTML = '<div class="text-center text-gray-500 py-4">No users found</div>';
        return;
    }

    users.forEach(user => {
        const userDiv = document.createElement('div');
        userDiv.className = 'flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer transition';
        userDiv.onclick = () => createPrivateChat(user._id);

        const isOnline = onlineUsers.has(user._id);
        const statusIndicator = isOnline ? 
            '<div class="online-indicator absolute bottom-0 right-0"></div>' :
            '<div class="offline-indicator absolute bottom-0 right-0"></div>';

        userDiv.innerHTML = `
            <div class="relative">
                <img src="${user.avatar}" alt="Avatar" class="w-10 h-10 rounded-full">
                ${statusIndicator}
            </div>
            <div class="flex-1">
                <h4 class="font-semibold text-gray-800">${user.username}</h4>
                <p class="text-xs text-gray-600">${user.email}</p>
            </div>
            <div class="text-xs ${isOnline ? 'text-green-600' : 'text-gray-500'}">
                ${isOnline ? 'Online' : 'Offline'}
            </div>
        `;

        container.appendChild(userDiv);
    });
}

async function createPrivateChat(userId) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/api/rooms/private`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ userId })
        });

        const room = await response.json();
        
        // Join the room via socket
        socket.emit('joinRoom', room._id);
        
        // Close modal and open the room
        closeNewChatModal();
        await loadRooms();
        openRoom(room);
    } catch (error) {
        console.error('Error creating private chat:', error);
    }
}

// Utility Functions
function updateRoomsList() {
    loadRooms();
}

function updateUserStatus(userId, status) {
    // Update status in rooms list
    loadRooms();
    
    // Update current chat if it's with this user
    if (currentRoom && currentRoom.roomType === 'private') {
        const otherUser = currentRoom.members.find(m => m._id === userId);
        if (otherUser) {
            document.getElementById('chat-status').textContent = status === 'online' ? 'Online' : 'Offline';
        }
    }
}

function updateAllUserStatuses() {
    loadRooms();
}

function scrollToBottom() {
    const container = document.getElementById('messages-container');
    container.scrollTop = container.scrollHeight;
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showCreateGroupModal() {
    alert('Group chat creation coming soon!');
}
