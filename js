// New Year countdown uses Bangladesh time (UTC+6): midnight, 1 January 2027.
const target = new Date("2027-01-01T00:00:00+06:00").getTime();
const countdownWrap = document.getElementById("countdownWrap");
const celebration = document.getElementById("celebration");
const countNumber = document.getElementById("countNumber");
const intro = document.getElementById("intro");
let lastShown = null;
let fireworksStarted = false;

function updateCountdown() {
  const remaining = target - Date.now();
  if (remaining <= 0) {
    countdownWrap.classList.add("hidden");
    intro.classList.add("hidden");
    celebration.classList.remove("hidden");
    if (!fireworksStarted) { fireworksStarted = true; startFireworks(); }
    return;
  }
  const seconds = Math.ceil(remaining / 1000);
  // Show a live countdown in days/hours/minutes until the final 10 seconds.
  if (seconds <= 10) {
    if (lastShown !== seconds) {
      countNumber.textContent = seconds;
      lastShown = seconds;
    }
  } else {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    countNumber.textContent = days > 0
      ? `${days}d ${String(hours).padStart(2,"0")}h`
      : `${String(hours).padStart(2,"0")}:${String(mins).padStart(2,"0")}:${String(secs).padStart(2,"0")}`;
    document.querySelector(".countdown-label").textContent = "TIME UNTIL OUR NEW CHAPTER";
  }
}
updateCountdown();
setInterval(updateCountdown, 250);

// Fireworks canvas: lightweight particle animation, no external library.
const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");
let W = 0, H = 0, particles = [], launchTimer = null;
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function burst(x, y) {
  const colors = ["#ffd7a1","#ffc4ed","#cbb8ff","#9eeaff","#fff4bd"];
  const color = colors[Math.floor(Math.random()*colors.length)];
  const amount = 65;
  for (let i=0;i<amount;i++) {
    const angle = Math.PI*2*i/amount;
    const speed = 1.2 + Math.random()*4.1;
    particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
      life:65+Math.random()*35,max:100,color,size:1+Math.random()*2.2});
  }
}
function animateFireworks() {
  ctx.clearRect(0,0,W,H);
  particles = particles.filter(p=>p.life>0);
  for (const p of particles) {
    p.x+=p.vx; p.y+=p.vy; p.vy+=.025; p.vx*=.99; p.vy*=.99; p.life--;
    ctx.globalAlpha = Math.max(0,p.life/p.max);
    ctx.fillStyle=p.color; ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha=1;
  requestAnimationFrame(animateFireworks);
}
animateFireworks();
function startFireworks() {
  burst(W*.5,H*.32);
  launchTimer = setInterval(()=>{
    burst(W*(.12+Math.random()*.76),H*(.12+Math.random()*.48));
  },650);
  setTimeout(()=>clearInterval(launchTimer),30000);
}

// Browsers require a user gesture before audio can play.
// This button currently controls a gentle synthesized celebratory tone.
const soundButton = document.getElementById("soundToggle");
let audioContext = null, soundOn = false, soundLoop = null;
function playChime() {
  if (!audioContext || !soundOn) return;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = "sine"; osc.frequency.value = 660;
  gain.gain.setValueAtTime(.0001,audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(.035,audioContext.currentTime+.03);
  gain.gain.exponentialRampToValueAtTime(.0001,audioContext.currentTime+.65);
  osc.connect(gain); gain.connect(audioContext.destination);
  osc.start(); osc.stop(audioContext.currentTime+.7);
}
soundButton.addEventListener("click", async ()=>{
  if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === "suspended") await audioContext.resume();
  soundOn = !soundOn;
  soundButton.textContent = soundOn ? "♫ Sound: On" : "♫ Sound: Off";
  if (soundLoop) clearInterval(soundLoop);
  if (soundOn) { playChime(); soundLoop = setInterval(playChime,2200); }
});
