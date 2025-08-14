(function () {
  // Create chat button
  const chatBtn = document.createElement('div');
  chatBtn.id = 'chat-button';
  chatBtn.innerHTML = '💬';
  Object.assign(chatBtn.style, {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    background: '#004aad',
    color: 'white',
    borderRadius: '50%',
    width: '60px',
    height: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: '28px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.3)',
    zIndex: '9999'
  });
  document.body.appendChild(chatBtn);

  // Create chat window
  const chatWindow = document.createElement('div');
  chatWindow.id = 'chat-window';
  Object.assign(chatWindow.style, {
    position: 'fixed',
    bottom: '90px',
    right: '20px',
    width: '320px',
    height: '450px',
    background: 'white',
    borderRadius: '10px',
    display: 'none',
    flexDirection: 'column',
    boxShadow: '0 4px 8px rgba(0,0,0,0.3)',
    overflow: 'hidden',
    border: '2px solid #004aad',
    zIndex: '9999'
  });
  chatWindow.innerHTML = `
    <div style="background:#004aad;color:white;padding:10px;display:flex;align-items:center;gap:8px;">
      <img src="https://techbliss.in/wp-content/uploads/2024/05/Logo1.png" style="height:30px;border-radius:4px;">
      <span>TechBliss Voice Assistant</span>
    </div>
    <div id="chat-messages" style="flex:1;padding:10px;overflow-y:auto;font-size:14px;background:#f9f9f9;"></div>
    <div style="display:flex;border-top:1px solid #ccc;background:white;">
      <input type="text" id="chat-input" placeholder="Type a message..." style="flex:1;padding:8px;border:none;outline:none;font-size:14px;">
      <button id="mic-btn" style="background:#004aad;color:white;border:none;padding:0 10px;cursor:pointer;font-size:16px;">🎤</button>
      <button id="send-btn" style="background:#004aad;color:white;border:none;padding:0 10px;cursor:pointer;font-size:16px;">➤</button>
    </div>
  `;
  document.body.appendChild(chatWindow);

  const chatMessages = chatWindow.querySelector('#chat-messages');
  const chatInput = chatWindow.querySelector('#chat-input');
  const micBtn = chatWindow.querySelector('#mic-btn');
  const sendBtn = chatWindow.querySelector('#send-btn');

  // Toggle chat window
  chatBtn.addEventListener('click', () => {
    chatWindow.style.display = chatWindow.style.display === 'flex' ? 'none' : 'flex';
    chatWindow.style.flexDirection = 'column';
  });

  // Add message
  function addMessage(text, sender) {
    const div = document.createElement('div');
    div.className = sender;
    div.innerText = text;
    Object.assign(div.style, {
      marginBottom: '8px',
      padding: '6px 10px',
      borderRadius: '8px',
      maxWidth: '80%',
      wordWrap: 'break-word',
      display: 'inline-block',
      textAlign: sender === 'user' ? 'right' : 'left',
      background: sender === 'user' ? '#004aad' : '#e6e6e6',
      color: sender === 'user' ? 'white' : 'black'
    });
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // Detect language for TTS
  function detectLanguage(text) {
    return /[ऀ-ॿ]/.test(text) ? "hi-IN" : "en-IN";
  }

  // Speak text
  function speak(text, lang) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    window.speechSynthesis.speak(utterance);
  }

  // Send message to Rasa backend
  function sendToRasa(message) {
    fetch("http://localhost:5005/webhooks/rest/webhook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sender: "user", message: message })
    })
    .then(res => res.json())
    .then(data => {
      if (data.length > 0 && data[0].text) {
        addMessage(data[0].text, 'bot');
        speak(data[0].text, detectLanguage(data[0].text));
      } else {
        addMessage("Sorry, I couldn't understand.", 'bot');
        speak("Sorry, I couldn't understand.", detectLanguage(message));
      }
    })
    .catch(err => {
      console.error(err);
      addMessage("Error connecting to server.", 'bot');
      speak("Error connecting to server.", detectLanguage(message));
    });
  }

  // Send button click
  sendBtn.addEventListener('click', () => {
    const message = chatInput.value.trim();
    if (message) {
      addMessage(message, 'user');
      sendToRasa(message);
      chatInput.value = '';
    }
  });

  // Mic button click
  micBtn.addEventListener('click', () => {
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = 'en-IN';
    recognition.start();
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      addMessage(transcript, 'user');
      sendToRasa(transcript);
    };
  });

})();
