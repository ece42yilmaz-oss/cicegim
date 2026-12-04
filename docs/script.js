
const canvas = document.getElementById("bouquetCanvas");
const ctx = canvas.getContext("2d");
const video = document.getElementById("sourceVideo");
const backgroundMusic = document.getElementById("backgroundMusic");
const message = document.getElementById("message");
const surpriseMessage = document.getElementById("surpriseMessage");
const replayButton = document.getElementById("replayButton");
const loadingStatus = document.getElementById("loadingStatus");
const bouquetFrame = document.querySelector(".bouquet-frame");

let completedPlays = 0;

canvas.width = 900;
canvas.height = 506;

const tempCanvas = document.createElement("canvas");
const tempCtx = tempCanvas.getContext("2d", {
  willReadFrequently: true
});

tempCanvas.width = canvas.width;
tempCanvas.height = canvas.height;

const characters = " .,:;irsXA253hMHGS#9B&@";
const cellWidth = 5;
const cellHeight = 6;

let lastFrameTime = 0;
const frameInterval = 1000 / 12;

// Create floating particles
const particles = Array.from({ length: 85 }, () => ({
  x: Math.random() * canvas.width,
  y: Math.random() * canvas.height,
  radius: Math.random() * 0.6 + 0.2,
  speed: Math.random() * 0.25 + 0.08,
  opacity: Math.random() * 0.4 + 0.15
}));

function drawParticles() {
  particles.forEach(particle => {
    particle.y -= particle.speed;
    particle.x += Math.sin(particle.y * 0.015) * 0.25;

    if (particle.y < 0) {
      particle.y = canvas.height;
      particle.x = Math.random() * canvas.width;
    }

    ctx.beginPath();
    ctx.arc(
      particle.x,
      particle.y,
      particle.radius,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = `rgba(255, 205, 230, ${particle.opacity})`;
    ctx.shadowColor = "#f3a6d0";
    ctx.shadowBlur = 8;
    ctx.fill();
  });

  ctx.shadowBlur = 0;
}

function drawFrame() {
  const scale = Math.max(
    canvas.width / video.videoWidth,
    canvas.height / video.videoHeight
  );

  const width = video.videoWidth * scale;
  const height = video.videoHeight * scale;

  const x = (canvas.width - width) / 2;
  const y = (canvas.height - height) / 2;

  tempCtx.fillStyle = "#050509";
  tempCtx.fillRect(0, 0, canvas.width, canvas.height);
  tempCtx.drawImage(video, x, y, width, height);

  const pixels = tempCtx.getImageData(
    0, 0, canvas.width, canvas.height
  ).data;

  ctx.fillStyle = "#050509";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.font = "6px monospace";
  ctx.textBaseline = "top";

  for (let y = 0; y < canvas.height; y += cellHeight) {
    for (let x = 0; x < canvas.width; x += cellWidth) {
      const index = (y * canvas.width + x) * 4;

      const red = pixels[index];
      const green = pixels[index + 1];
      const blue = pixels[index + 2];

      const brightness =
        0.299 * red + 0.587 * green + 0.114 * blue;

      if (brightness < 25) continue;

      const charIndex = Math.floor(
        brightness / 255 * (characters.length - 1)
      );

      // Very subtle character brightness variation
      ctx.globalAlpha = 0.88 + Math.random() * 0.12;
      ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
      ctx.fillText(characters[charIndex], x, y);
    }
  }

  ctx.globalAlpha = 1;

  // Draw particles over the flowers
  drawParticles();
}

function animate(time) {

  if (video.paused || video.ended) return;

  if (time - lastFrameTime >= frameInterval) {
    drawFrame();
    lastFrameTime = time;
  }

  requestAnimationFrame(animate);
}

function waitForFrameTransition() {
  return new Promise(resolve => {
    let timeoutId;
    const finish = () => {
      bouquetFrame.removeEventListener("transitionend", onTransitionEnd);
      clearTimeout(timeoutId);
      resolve();
    };
    const onTransitionEnd = event => {
      if (event.target === bouquetFrame && event.propertyName === "max-height") {
        finish();
      }
    };

    bouquetFrame.addEventListener("transitionend", onTransitionEnd);
    timeoutId = setTimeout(finish, 1700);
  });
}

function showPreparingStatus() {
  loadingStatus.textContent = "hazırlanıyor...";
  loadingStatus.classList.remove("hidden");
}

video.addEventListener("loadstart", showPreparingStatus);
video.addEventListener("waiting", showPreparingStatus);
video.addEventListener("playing", () => {
  loadingStatus.classList.add("hidden");
});

video.addEventListener("ended", async () => {
  completedPlays += 1;
  const frameTransition = waitForFrameTransition();
  bouquetFrame.classList.add("removing");
  await frameTransition;
  message.classList.add("show");
  const replayCount = completedPlays - 1;
  if (replayCount > 0 && replayCount % 2 === 0) {
    surpriseMessage.classList.add("show");
  }
  replayButton.classList.add("visible");
});

replayButton.addEventListener("click", async () => {
  replayButton.classList.remove("visible");
  message.classList.remove("show");
  surpriseMessage.classList.remove("show");
  showPreparingStatus();

  const frameTransition = waitForFrameTransition();
  bouquetFrame.classList.remove("removing");
  await frameTransition;

  canvas.classList.add("visible");

  try {
    video.currentTime = 0;
    await video.play();
    requestAnimationFrame(animate);
  } catch (error) {
    console.error("Flower video replay failed:", error);
    loadingStatus.textContent = "yeniden oynatılamadı.";
  }
});

video.addEventListener("error", () => {
  console.error("Video error:", video.error);
  loadingStatus.textContent = "çiçek hazırlanamadı.";
});

video.addEventListener("stalled", () => {
  console.warn("Video playback has stalled.");
});


/* PASSWORD SYSTEM */

// Change this to your chosen password

/* PASSWORD SYSTEM */

const correctPassword = "bebegim";

const passwordForm = document.getElementById("passwordForm");
const passwordInput = document.getElementById("passwordInput");
const entrance = document.getElementById("entrance");
const flowerExperience = document.getElementById("flowerExperience");
const errorMessage = document.getElementById("errorMessage");

passwordForm.addEventListener("submit", async function(event) {

  event.preventDefault();

  if (passwordInput.value.trim() !== correctPassword) {
    errorMessage.textContent = "Şifre yanlış.";
    passwordInput.value = "";
    passwordInput.focus();
    return;
  }

  errorMessage.textContent = "";
  const submitButton = passwordForm.querySelector("button");
  submitButton.disabled = true;

  entrance.classList.add("hidden");
  flowerExperience.classList.add("unlocked");

  backgroundMusic.play().catch(error => {
    console.error("Background music playback failed:", error);
  });

  try {
    video.load();

    await video.play();

    canvas.classList.add("visible");
    requestAnimationFrame(animate);

  } catch (error) {
    console.error("Flower video failed:", error);
    loadingStatus.textContent = "Video oynatılamadı.";
  }

});
