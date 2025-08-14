(function() {
    const rasaServerUrl = "https://<your-rasa-server-domain>/webhooks/rest/webhook";
    
    let recognition;
    if ('webkitSpeechRecognition' in window) {
        recognition = new webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-IN'; // Change to 'hi-IN' for Hindi
    }

    function speak(text) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = /[\u0900-\u097F]/.test(text) ? 'hi-IN' : 'en-IN';
        speechSynthesis.speak(utterance);
    }

    function sendMessage(message) {
        fetch(rasaServerUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sender: "user", message })
        })
        .then(res => res.json())
        .then(data => {
            if (data.length > 0 && data[0].text) {
                speak(data[0].text);
                console.log("Bot:", data[0].text);
            }
        })
        .catch(err => console.error(err));
    }

    function startVoiceAssistant() {
        recognition.start();
        recognition.onresult = function(event) {
            const userSpeech = event.results[0][0].transcript;
            console.log("User:", userSpeech);
            sendMessage(userSpeech);
        };
    }

    // Add button to page
    const btn = document.createElement("button");
    btn.innerText = "🎤 Talk to Techbliss Bot";
    btn.style.position = "fixed";
    btn.style.bottom = "20px";
    btn.style.right = "20px";
    btn.style.padding = "10px 20px";
    btn.onclick = startVoiceAssistant;
    document.body.appendChild(btn);
})();
