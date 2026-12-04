(function (global) {
  const SOUND_KEY = "mia_sound_on_v1";
  let soundOn = true;
  let audioCtx = null;

  try {
    const saved = localStorage.getItem(SOUND_KEY);
    if (saved === "0") soundOn = false;
  } catch (e) {}

  function pickBestZhVoice() {
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    if (!voices.length) return null;
    const preferredNames = [
      "tingting", "ting-ting", "xiaoxiao", "yaoyao", "huihui",
      "meijia", "sin-ji", "google 普通话", "siri"
    ];
    const zhVoices = voices.filter(v => (v.lang || "").toLowerCase().startsWith("zh"));
    for (const key of preferredNames) {
      const match = zhVoices.find(v => (v.name || "").toLowerCase().includes(key));
      if (match) return match;
    }
    return zhVoices.find(v => (v.lang || "").toLowerCase().includes("zh-cn")) || zhVoices[0] || null;
  }

  function speakText(text) {
    if (!text || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "zh-CN";
      const voice = pickBestZhVoice();
      if (voice) utter.voice = voice;
      utter.rate = text.length <= 2 ? 0.65 : 0.78;
      utter.pitch = 1.08;
      window.speechSynthesis.speak(utter);
    } catch (e) {}
  }

  function playTone(type) {
    if (!soundOn) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === "know") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(783.99, now + 0.09);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.28);
      } else if (type === "unknow") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(349.23, now);
        osc.frequency.setValueAtTime(293.66, now + 0.11);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.28);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(600, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.07);
      }
    } catch (e) {}
  }

  function updateSoundButton(btn) {
    const target = btn || document.getElementById("soundBtn");
    if (target) {
      target.textContent = "音效：" + (soundOn ? "开" : "关");
    }
  }

  function toggleSound(btn) {
    soundOn = !soundOn;
    try {
      localStorage.setItem(SOUND_KEY, soundOn ? "1" : "0");
    } catch (e) {}
    updateSoundButton(btn);
    if (soundOn) playTone("tap");
  }

  global.MiaAudio = {
    isSoundOn: function () { return soundOn; },
    speakText: speakText,
    playTone: playTone,
    toggleSound: toggleSound,
    updateSoundButton: updateSoundButton
  };
})(window);
