
"use strict";

const Friday = {
  recognition: null,
  listening: false,

  elements: {
    status: document.getElementById("status"),
    reactor: document.getElementById("reactor"),
    clock: document.getElementById("clock"),
    date: document.getElementById("date"),
    battery: document.getElementById("battery"),
    message: document.getElementById("message")
  },

  init() {
    this.updateClock();
    setInterval(() => this.updateClock(), 1000);
    this.updateBattery();
    this.setupVoice();
  },

  updateClock() {
    const now = new Date();

    if (this.elements.clock) {
      this.elements.clock.textContent =
        now.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        });
    }

    if (this.elements.date) {
      this.elements.date.textContent =
        now.toLocaleDateString("en-IN", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric"
        });
    }
  },

  setStatus(message) {
    if (this.elements.status) {
      this.elements.status.textContent = message;
    }
  },

  speak(message) {
    this.setStatus(message);

    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = "en-IN";
    utterance.rate = 1;
    utterance.pitch = 1;

    window.speechSynthesis.speak(utterance);
  },

  setupVoice() {
    const Recognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!Recognition) return;

    this.recognition = new Recognition();
    this.recognition.lang = "en-IN";
    this.recognition.continuous = false;
    this.recognition.interimResults = false;

    this.recognition.onstart = () => {
      this.listening = true;
      this.setStatus("LISTENING · SPEAK NOW");

      this.elements.reactor?.classList.add("listening");
    };

    this.recognition.onresult = event => {
      const command =
        event.results[0][0].transcript.trim();

      this.handleCommand(command);
    };

    this.recognition.onerror = event => {
      this.setStatus("VOICE ERROR · " + event.error);
    };

    this.recognition.onend = () => {
      this.listening = false;
      this.elements.reactor?.classList.remove("listening");
    };
  },

  listen() {
    if (!this.recognition) {
      this.setStatus("VOICE RECOGNITION NOT SUPPORTED");
      return;
    }

    if (this.listening) return;

    try {
      this.recognition.start();
    } catch (error) {
      this.setStatus("MICROPHONE COULD NOT START");
    }
  },

  stop() {
    this.recognition?.stop();
    window.speechSynthesis?.cancel();

    this.listening = false;
    this.elements.reactor?.classList.remove("listening");
    this.setStatus("VOICE SYSTEM STOPPED");
  },

  handleCommand(command) {
    const text = command.toLowerCase();

    if (text.includes("hello") || text.includes("hi")) {
      this.speak("Hello. FRIDAY systems are ready.");
    } else if (text.includes("time")) {
      this.speak("The time is " +
        new Date().toLocaleTimeString());
    } else if (text.includes("date")) {
      this.speak("Today is " +
        new Date().toDateString());
    } else if (text.includes("battery")) {
      this.updateBattery(true);
    } else if (text.includes("open chatgpt")) {
      this.openChatGPT();
    } else {
      this.setStatus("COMMAND RECEIVED · " + command);
    }
  },

  async updateBattery(speakResult = false) {
    if (!navigator.getBattery) {
      if (speakResult) {
        this.speak("Battery information is unavailable.");
      }
      return;
    }

    try {
      const battery = await navigator.getBattery();
      const percentage = Math.round(battery.level * 100);

      if (this.elements.battery) {
        this.elements.battery.textContent = percentage + "%";
      }

      if (speakResult) {
        this.speak("Battery level is " + percentage + " percent.");
      }
    } catch {
      if (speakResult) {
        this.speak("Unable to read battery information.");
      }
    }
  },

  openChatGPT() {
    window.open("https://chatgpt.com/", "_blank");
  },

  openVoice() {
    window.open("https://chatgpt.com/", "_blank");
  },

  sendMessage() {
    const message = this.elements.message?.value.trim();

    if (!message) return;

    window.open(
      "https://chatgpt.com/?q=" + encodeURIComponent(message),
      "_blank"
    );

    this.elements.message.value = "";
  }
};

window.FRIday = Friday;
window.FRIday.init();
