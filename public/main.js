const socket = io();

const clientsTotal = document.getElementById('client-total');
const messageContainer = document.getElementById('message-container');
const nameInput = document.getElementById('name-input');
const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');

const messageTone = new Audio('/message-tone.mp3');

// function to generate random author name
function generateRandomName() {
  const authors = [
    "Shakespeare", "Chaucer", "Milton", "Wordsworth", "Keats",
    "Shelley", "Byron", "Tennyson", "Dickens", "Austen",
    "Bronte", "Eliot", "Conrad", "Wilde", "Joyce",
    "Orwell", "Woolf", "Huxley", "Tolkien", "Lewis"
  ];
  const randomAuthor = authors[Math.floor(Math.random() * authors.length)];
  const randomNum = Math.floor(Math.random() * 1000);
  return randomAuthor + randomNum;
}

// assign random author name immediately when page loads
nameInput.value = generateRandomName();
nameInput.setAttribute("readonly", true); 

// assign a color to each username
const userColors = {};
function getUserColor(name) {
  if (!userColors[name]) {
    const colors = [
      '#e21400', '#91580f', '#f8a700', '#f78b00',
      '#58dc00', '#287b00', '#a8f07a', '#4ae8c4',
      '#3b88eb', '#3824aa', '#a700ff', '#d300e7'
    ];
    userColors[name] = colors[Math.floor(Math.random() * colors.length)];
  }
  return userColors[name];
}

// handle form submit
messageForm.addEventListener('submit', (e) => {
  e.preventDefault();
  sendMessage();
});


messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

socket.on('clients-total', (data) => {
  clientsTotal.innerText = `Total Clients: ${data}`;
});

function sendMessage() {
  if (messageInput.value.trim() === '') return;

  const data = {
    name: nameInput.value,   
    message: messageInput.value,
    dateTime: new Date(),
  };

  socket.emit('message', data);
  addMessageToUI(true, data);
  messageInput.value = '';
}

socket.on('chat-message', (data) => {
  messageTone.play();
  addMessageToUI(false, data);
});

function addMessageToUI(isOwnMessage, data) {
  clearFeedback();

  const userColor = getUserColor(data.name);
  const initials = data.name ? data.name.charAt(0).toUpperCase() : "?";

  const avatar = `<div class="avatar" style="background:${userColor}">${initials}</div>`;
  const bubble = `
    <p class="message">
      ${data.message}
      <span style="color:${userColor}">${data.name} ● ${moment(data.dateTime).fromNow()}</span>
    </p>
  `;

  const element = `
    <li class="${isOwnMessage ? 'message-right' : 'message-left'}">
      <div class="message-row">
        ${isOwnMessage ? bubble + avatar : avatar + bubble}
      </div>
    </li>
  `;

  messageContainer.innerHTML += element;
  scrollToBottom();
}

function scrollToBottom() {
  messageContainer.scrollTo(0, messageContainer.scrollHeight);
}

// typing feedback
messageInput.addEventListener('focus', () => {
  socket.emit('feedback', {
    feedback: `✍️ ${nameInput.value} is typing a message`,
  });
});

messageInput.addEventListener('keypress', () => {
  socket.emit('feedback', {
    feedback: `✍️ ${nameInput.value} is typing a message`,
  });
});

messageInput.addEventListener('blur', () => {
  socket.emit('feedback', { feedback: '' });
});

socket.on('feedback', (data) => {
  clearFeedback();
  if (data.feedback) {
    const element = `
      <li class="message-feedback">
        <p class="feedback" id="feedback">${data.feedback}</p>
      </li>
    `;
    messageContainer.innerHTML += element;
    scrollToBottom();
  }
});

function clearFeedback() {
  document.querySelectorAll('li.message-feedback').forEach((element) => {
    element.parentNode.removeChild(element);
  });
}
