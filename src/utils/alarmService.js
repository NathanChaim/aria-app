class AlarmService {
  constructor() {
    this.audioCtx = null;
    this.checkInterval = null;
  }

  async requestPermission() {
    if ('Notification' in window) {
      const perm = await Notification.requestPermission();
      return perm === 'granted';
    }
    return false;
  }

  playAlarm() {
    try {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const playBeep = (freq, start, duration) => {
        const osc  = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.6, this.audioCtx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + start + duration);
        osc.start(this.audioCtx.currentTime + start);
        osc.stop(this.audioCtx.currentTime + start + duration + 0.1);
      };
      for (let i = 0; i < 5; i++) {
        playBeep(880, i * 0.6, 0.4);
        playBeep(660, i * 0.6 + 0.1, 0.3);
      }
    } catch {}
  }

  vibrate() {
    if ('vibrate' in navigator) {
      navigator.vibrate([500, 200, 500, 200, 500]);
    }
  }

  showNotification(label) {
    if (Notification.permission === 'granted') {
      new Notification('⏰ ARIA — ' + label, {
        body: 'Hora de começar! Toque para abrir.',
        icon: '/icon-192.png',
        tag: 'aria-alarm',
        requireInteraction: true,
      });
    }
  }

  triggerAlarm(alarm) {
    this.playAlarm();
    if (alarm.vibrate !== false) this.vibrate();
    this.showNotification(alarm.label || 'Alarme');
  }

  startChecking(getAlarms) {
    if (this.checkInterval) return;
    this.checkInterval = setInterval(() => {
      const alarms = getAlarms();
      const now = new Date();
      const hh  = String(now.getHours()).padStart(2, '0');
      const mm  = String(now.getMinutes()).padStart(2, '0');
      const currentTime = `${hh}:${mm}`;
      const currentDay  = now.getDay();

      for (const alarm of alarms) {
        if (!alarm.active) continue;
        if (alarm.time !== currentTime) continue;
        if (alarm.days.length > 0 && !alarm.days.includes(currentDay)) continue;
        this.triggerAlarm(alarm);
      }
    }, 30000);
  }

  stopChecking() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }
}

export const alarmService = new AlarmService();
