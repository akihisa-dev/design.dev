const wave = document.querySelector("#wave");
const context = wave.getContext("2d");
const composer = document.querySelector(".composer");
const pitch = document.querySelector("#pitch");
const status = document.querySelector("#wave-status");

const drawingWidth = 660;
const drawingHeight = 340;
const waveColor = getComputedStyle(wave).getPropertyValue("--wave").trim();
const pitches = ["Low pitch", "Midrange pitch", "High pitch"];
let currentPitch = 1;

// The back and front edges use the same phase with different horizontal scales.
function drawWave() {
  const { width, height } = wave.getBoundingClientRect();
  const scale = window.devicePixelRatio;
  wave.width = Math.round(width * scale);
  wave.height = Math.round(height * scale);
  context.setTransform(wave.width / drawingWidth, 0, 0, wave.height / drawingHeight, 0, 0);

  const cycles = [1.25, 2, 3][currentPitch];
  const lineCount = 72;
  const segmentCount = 160;

  for (let line = 0; line <= lineCount; line += 1) {
    const depth = line / lineCount;
    context.beginPath();

    for (let segment = 0; segment <= segmentCount; segment += 1) {
      const progress = segment / segmentCount;
      const phase = progress * cycles * Math.PI * 2;
      const envelope = Math.sin(Math.PI * progress) ** 0.7;
      const x = 10 + progress * (515 + 125 * depth) + 14 * depth * Math.sin(phase) * envelope;
      const crest = -Math.sin(phase) * (23 + 51 * envelope);
      const y = 88 + 72 * progress + crest + depth * (105 * progress + 75 * envelope);

      if (segment === 0) {
        context.moveTo(x, y);
      } else {
        context.lineTo(x, y);
      }
    }

    context.strokeStyle = waveColor;
    context.globalAlpha = 0.39 + 0.37 * depth;
    context.lineWidth = 0.75;
    context.stroke();
  }
}

if (context) {
  new ResizeObserver(drawWave).observe(wave);
  composer.addEventListener("submit", (event) => {
    event.preventDefault();
    currentPitch = pitch.value === "0" ? 1 : 1 + Number(pitch.value);
    const pitchName = pitches[currentPitch];
    wave.setAttribute("aria-label", `Blue ribbon of fine lines showing ${pitchName.toLowerCase()}`);
    status.textContent = pitchName;
    drawWave();
  });
} else {
  pitch.disabled = true;
  composer.querySelector("button").disabled = true;
  status.textContent = "Wave preview is unavailable in this browser";
}
