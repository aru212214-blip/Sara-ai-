

const statusBox = document.getElementById("status");
const chat = document.getElementById("chat");

let recognition;
let listening = false;

function speak(text) {
  speechSynthesis.cancel();

  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = "hi-IN";
  voice.rate = 0.95;
  voice.pitch = 1.15;

  const voices = speechSynthesis.getVoices();

  const hindiVoice = voices.find(v =>
    v.lang.toLowerCase().startsWith("hi")
  );

  if (hindiVoice) {
    voice.voice = hindiVoice;
  }

  speechSynthesis.speak(voice);
}

function addMessage(sender, text) {
  const p = document.createElement("p");
  p.className = sender;
  p.textContent =
    (sender === "user" ? "आप: " : "सारा: ") + text;
  chat.appendChild(p);
  chat.scrollTop = chat.scrollHeight;
}

function reply(text) {
  const message = text.toLowerCase();

  let answer = "जी, बताइए। मैं आपकी बात सुन रही हूँ।";

  if (message.includes("नमस्ते") ||
      message.includes("हेलो")) {
    answer = "नमस्ते! आप कैसे हैं?";
  } else if (message.includes("नाम")) {
    answer = "मेरा नाम सारा है।";
  } else if (message.includes("कैसी हो")) {
    answer = "मैं अच्छी हूँ। आप कैसे हैं?";
  } else if (message.includes("समय")) {
    answer = "अभी समय है " +
      new Date().toLocaleTimeString("hi-IN");
  } else if (message.includes("बंद")) {
    answer = "ठीक है, फिर मिलते हैं।";
  }

  addMessage("sara", answer);
  speak(answer);
}

function sendMessage() {
  const input = document.getElementById("message");
  const text = input.value.trim();

  if (!text) return;

  addMessage("user", text);
  input.value = "";
  reply(text);
}

function startListening() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    statusBox.textContent =
      "इस ब्राउज़र में Voice Recognition उपलब्ध नहीं है।";
    return;
  }

  if (listening) return;

  recognition = new SpeechRecognition();
  recognition.lang = "hi-IN";
  recognition.continuous = true;
  recognition.interimResults = false;

  recognition.onstart = () => {
    listening = true;
    statusBox.textContent = "सारा सुन रही है...";
  };

  recognition.onresult = event => {
    const result =
      event.results[event.results.length - 1][0].transcript;

    addMessage("user", result);
    reply(result);
  };

  recognition.onerror = () => {
    statusBox.textContent = "माइक की अनुमति जाँचें।";
  };

  recognition.onend = () => {
    listening = false;
    statusBox.textContent = "सुनना बंद हुआ।";
  };

  recognition.start();
}

function stopSpeaking() {
  speechSynthesis.cancel();

  if (recognition) {
    recognition.stop();
  }

  statusBox.textContent = "सारा अभी शांत है।";
}

speechSynthesis.onvoiceschanged = () => {
  speechSynthesis.getVoices();
};
