function initLiliana() {
// ==========================================
// 0. ASSET
// ==========================================

function assetUrl(path) {  
    if (  
        typeof chrome !== "undefined" &&  
        chrome.runtime &&  
        typeof chrome.runtime.getURL === "function"  
    ) {  
        return chrome.runtime.getURL(path);  
    }  

    return path;  
}  

// ==========================================  
// 1. DOM  
// ==========================================  

function ensurePetDOM() {
    let root = document.getElementById("liliana");

    // Chỉ tạo nhân vật nếu HTML chưa có sẵn
    if (!root) {
        root = document.createElement("div");
        root.id = "liliana";
        root.className = "pet standing";

        root.innerHTML = `
            <div id="pet-speech-bubble" class="speech-bubble"></div>

            <div id="pet-visual">
                <img
                    id="pet-image"
                    src="${assetUrl("asset/standing/standing.png")}"
                    alt="Liliana"
                    draggable="false"
                >

                <div id="hitboxes">
                    <div class="hitbox" id="head-area" data-action="head"></div>
                    <div class="hitbox" id="ear-area" data-action="ear"></div>
                    <div class="hitbox" id="body-area" data-action="body"></div>
                    <div class="hitbox" id="tail-area" data-action="tail"></div>
                </div>
            </div>
        `;

        (document.body || document.documentElement).appendChild(root);
    }

    // Luôn thiết lập bong bóng, kể cả khi root đã tồn tại trong HTML
    const bubbleEl = root.querySelector("#pet-speech-bubble");

    if (bubbleEl) {
        Object.assign(bubbleEl.style, {
            position: "absolute",
            bottom: "calc(100% + 130px)",
            left: "50%",
            transform: "translateX(-50%)",
            marginBottom: "8px",
            padding: "6px 11px",
            background: "rgba(255, 255, 255, 0.96)",
            color: "#222",
            fontSize: "12px",
            fontWeight: "600",
            lineHeight: "1.35",
            border: "1px solid lightblue",
            borderRadius: "10px",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.18)",
            pointerEvents: "none",
            opacity: "0",
            width: "220px",
            transition: "opacity 0.25s ease",
            whiteSpace: "normal",
            overflowWrap: "break-word",
            textAlign: "center",
            maxWidth: "220px",
            zIndex: "2147483647"
        });
    }

    return root;
}
const liliana = ensurePetDOM();  
const bubbleSpeech = document.getElementById("pet-speech-bubble")  
const petImage = document.getElementById("pet-image");  
const hitboxes = document.getElementById("hitboxes");  
const petVisual = document.getElementById("pet-visual");  

if (!liliana || !petImage || !hitboxes || !petVisual) {  
    console.error("Liliana Web Pet: Missing DOM elements!");  
    return;  
}  

console.log("Liliana Web Pet initialized!");  

// ==========================================  
// 2. STATE  
// ==========================================  

const petState = {  
    pose: "standing",  
    action: null,  
    interaction: null,  
    direction: "idle",
    isVisible: true,  
    isDragging: false,  
    isSleeping: false,  
    isWakingUp: false  
};  

// ==========================================  
// 3. SCALE  
// ==========================================  

const imageScale = {  
    standing: 2.3,  
    sitting: 2.3,  
    sittingFall: 1.65,  
    left: 2.3,  
    right: 2.3,  
    sleep: 1.65,  
    interaction: 2.32,  
    dragging: 2.3,  
    falling: 2.3  
};  

function applyScale(scaleValue) {  
    petVisual.style.transform = `scale(${scaleValue})`;  
}  

// ==========================================  
// 4. IMAGES  
// ==========================================  

const petImages = {  
    sitting: assetUrl("asset/sitting/sitting1.png"),  
    sittingFall: assetUrl("asset/sitting/sitting4.png"),  
    standing: assetUrl("asset/standing/standing.png"),  
    dragging: assetUrl("asset/interaction/drag.png"),  
    falling: assetUrl("asset/interaction/falling.png"),  
    left: assetUrl("asset/walking/walkLeft.png"),  
    right: assetUrl("asset/walking/walkRight.png")  
};  

const sittingFrames = [  
    assetUrl("asset/sitting/sitting1.png"),  
    assetUrl("asset/sitting/sitting2.png"),  
    assetUrl("asset/sitting/sitting3.png"),  
    assetUrl("asset/sitting/sitting2.png")  
];  

const wakingUpFrames = Array.from(  
    { length: 4 },  
    (_, index) => assetUrl(`asset/waking/waking${index + 1}.png`)  
);  

const sleepFrames = Array.from(  
    { length: 8 },  
    (_, index) => assetUrl(`asset/sleep/sleep${index + 1}.png`)  
);  

const handWaveFrames = [  
    assetUrl("asset/handWave/handWave1.png"),  
    assetUrl("asset/handWave/handWave2.png")  
];  

const interactionImages = {  
    head: assetUrl("asset/interaction/clickHead.png"),  
    body: assetUrl("asset/interaction/clickBody.png"),  
    tail: assetUrl("asset/interaction/clickTail.png"),  
    ear: assetUrl("asset/interaction/clickEar.png"),  
    doubleClick: assetUrl("asset/interaction/doubleClick.png"),  
    drag: assetUrl("asset/interaction/drag.png")  
};  

const bubbleSound = [
    new Audio(  
    assetUrl("asset/sound/heh.mp3")), 
    new Audio(  
    assetUrl("asset/sound/ehh.mp3")),
    new Audio(  
    assetUrl("asset/sound/laugh.mp3"))
]
// ==========================================  
// 5. TIMERS  
// ==========================================  

let sittingIntervalId = null;  
let sittingFrameIndex = 0;  

let interactionTimer = null;  
let standingTimer = null;  
let sittingFallTimer = null;  

let walkAnimationId = null;  
let walkDecisionTimer = null;  

let fallAnimationId = null;  
let velocityY = 0;  

let handWaveIntervalId = null;  
let handWaveTimeoutId = null;  
let handWaveFrameIndex = 0;  

let idleTimeoutId = null;  
let sleepFrameTimeoutId = null;  

let wakingUpTimer = null;  
let wakeTransitionTimer = null;  

let pendingAction = null;  

let wasDragged = false;  
let dragResetTimer = null;  

let pokeCount = 0;  
let idleResetTimer = null;  
let bubbleHideTimer = null;
let bubbleAudioCtx = null;
let bubbleGainNode = null;
const connectedBubbleSounds = new WeakSet();


// ==========================================
// 6. CONFIG
// ==========================================

const IDLE_SLEEP_DELAY = 3 * 60 * 1000;  
const SLEEP_FRAME_DURATION = 1100;  

const HAND_WAVE_FRAME_INTERVAL_MS = 600;  
const HAND_WAVE_DURATION_MS = 4500;  

const WALK_SPEED = 0.6;  
const DRAG_THRESHOLD = 5;  
const GRAVITY = 0.35;  

const LILI_BUBBLE_CONFIG = {  
  pokeThreshold: 4,        
  idleResetMs: 8000,       
  bubbleDurationMs: 4500,   
  soundVolume: 1.20

};

const LILI_QUOTES_BY_PART = {
  head: [
    "Xoa đầu nhẹ thôi nhé, rối tóc tớ mất!",
    "Hôm nay cậu đang làm gì thế?",
    "Có chuyện gì vui kể tớ nghe với!"
  ],
  ear: [
    "Tai tớ nhạy lắm đấy, đừng chạm bất ngờ vậy chứ!",
    "Nhột quá đi mất, cậu cố tình đúng không?",
    "Cần tớ đi cùng qua trang khác không?"
  ],
  body: [
    "Đang xem gì mà chăm chú vậy?",
    "Cậu ngồi máy lâu rồi đấy, nghỉ mắt chút đi.",
    "Hôm nay gió mát quá, tớ muốn đi dạo quanh màn hình."
  ],
  tail: [
    "Đừng có chọc vào đuôi tớ chứ!",
    "Đuôi tớ không phải đồ chơi đâu nhé!",
    "Á! Chạm vào đuôi là tớ giật mình đấy!"
  ],
  default: [
    "Hôm nay cậu đang làm gì thế?",
    "Có chuyện gì vui kể tớ nghe với!"
  ]
};

const LILI_QUOTES_POKE = [
  "Bấm nhiều quá rồi đấy nhé!",
  "Tớ dỗi thật đấy, đừng chọc nữa!",
  "Chọc hoài là tớ không thèm nói chuyện đâu!",
  "Tay cậu nhanh thật đấy, nhưng chọc vừa thôi chứ!",
  "Đừng bấm nữa mà, tớ chóng mặt rồi nè...",
  "Hứ, cậu cứ thế là tớ giận thật luôn đấy!"
];


// ==========================================  
// 7. TIMER MANAGER  
// ==========================================  

function stopIdleTimer() {  
    clearTimeout(idleTimeoutId);  
    idleTimeoutId = null;  
}  

function stopStandingTimer() {  
    clearTimeout(standingTimer);  
    standingTimer = null;  
}  

function stopSittingFall() {  
    clearTimeout(sittingFallTimer);  
    sittingFallTimer = null;  
}  

function stopSleepSequence() {  
    clearTimeout(sleepFrameTimeoutId);  
    sleepFrameTimeoutId = null;  
}  

// ==========================================  
// 8. VISUAL MANAGER  
// ==========================================  

function setPose(pose) {  
    if (!petImages[pose]) {  
        console.error("Invalid pose:", pose);  
        return;  
    }  

    petState.pose = pose;  

    petImage.src = petImages[pose];  

    applyScale(imageScale[pose] ?? 1);  

    liliana.className = `pet ${pose}`;  
    petVisual.className = `pet ${pose}`;  
}  

setPose("standing");  

// ==========================================  
// 9. SITTING ANIMATION  
// ==========================================  

function stopSittingAnimation() {  
    if (sittingIntervalId !== null) {  
        clearInterval(sittingIntervalId);  
        sittingIntervalId = null;  
    }  

    sittingFrameIndex = 0;  
}  

function startSittingAnimation() {  
    stopSittingAnimation();  

    if (  
        petState.pose !== "sitting" ||  
        petState.isDragging ||  
        petState.isSleeping ||  
        petState.isWakingUp ||  
        petState.interaction !== null ||  
        !petState.isVisible  ||
        fallAnimationId !== null ||
        handWaveTimeoutId !== null
    ) {  
        return;  
    }  

    sittingFrameIndex = 0;  

    petImage.src = sittingFrames[0];  
    applyScale(imageScale.sitting);  

    sittingIntervalId = setInterval(() => {  
        if (  
            petState.pose !== "sitting" ||  
            petState.interaction !== null ||  
            petState.isDragging ||  
            petState.isSleeping ||  
            petState.isWakingUp ||  
            !petState.isVisible  
        ) {  
            stopSittingAnimation();  
            return;  
        }  

        sittingFrameIndex =  
            (sittingFrameIndex + 1) % sittingFrames.length;  

        petImage.src = sittingFrames[sittingFrameIndex];  

        applyScale(imageScale.sitting);  
    }, 1000);  
}  


// ==========================================  
// 10. BUBBLE TEXT INTERACTION  
// ==========================================  
 
 function updateBubblePosition() {
  if (!bubbleSpeech || !liliana) return;

  const padding = 8;
  const petRect = liliana.getBoundingClientRect();
  const bubbleWidth = bubbleSpeech.offsetWidth || 220;

  
  const petCenterX = petRect.left + petRect.width / 2;
  const desiredViewportLeft = petCenterX - bubbleWidth / 2;

  
  const minLeft = padding;
  const maxLeft = Math.max(padding, window.innerWidth - bubbleWidth - padding);

  const clampedViewportLeft = Math.min(Math.max(minLeft, desiredViewportLeft), maxLeft);

  // Chuyển ngược từ tọa độ viewport sang tọa độ tương đối bên trong #liliana
  const relativeLeft = clampedViewportLeft - petRect.left;

  bubbleSpeech.style.transform = "none";
  bubbleSpeech.style.left = `${relativeLeft}px`;
}

 function playRandomBubbleSound() {

  if(handWaveIntervalId !== null || handWaveTimeoutId !== null) return;

  if (!Array.isArray(bubbleSound) || bubbleSound.length === 0) return;

  const index = Math.floor(Math.random() * bubbleSound.length);
  const sound = bubbleSound[index];
  if (!sound) return;

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (AudioContextClass) {
    if (!bubbleAudioCtx) {
      bubbleAudioCtx = new AudioContextClass();
      bubbleGainNode = bubbleAudioCtx.createGain();
      bubbleGainNode.connect(bubbleAudioCtx.destination);
    }

    if (bubbleAudioCtx.state === "suspended") {
      bubbleAudioCtx.resume();
    }

    // Mỗi thẻ Audio chỉ được nối createMediaElementSource 1 lần duy nhất
    if (!connectedBubbleSounds.has(sound)) {
      const source = bubbleAudioCtx.createMediaElementSource(sound);
      source.connect(bubbleGainNode);
      connectedBubbleSounds.add(sound);
    }

    // Đặt > 1 ở đây (ví dụ 1.5 = to hơn 150%)
    bubbleGainNode.gain.value = LILI_BUBBLE_CONFIG.soundVolume;
  }

  sound.volume = 1; // Luôn giữ audio.volume <= 1
  sound.currentTime = 0;
  sound.play()?.catch(() => {});
}


  
 function canBubble() {  
   return (!petState.isSleeping &&  
           !petState.isDragging &&  
           petState.isVisible &&  
           fallAnimationId === null  
          )  
 }  

 function showBubble (quote) {  
   if(!canBubble() || !bubbleSpeech) return;  
   clearTimeout(bubbleHideTimer)  
     
   bubbleSpeech.textContent = quote; 
   updateBubblePosition(); 
   bubbleSpeech.style.opacity = "1";  
     
   bubbleHideTimer = setTimeout(() => {  
     bubbleSpeech.style.opacity = "0"  
     bubbleHideTimer = null  
   }, LILI_BUBBLE_CONFIG.bubbleDurationMs)  
 }  

 function resetBubbleState() {  
   pokeCount = 0  
   clearTimeout(idleResetTimer)  
   clearTimeout(bubbleHideTimer);  
   bubbleHideTimer = null;  
   idleResetTimer = null;  


   bubbleSpeech.style.opacity = "0"  
     
 }  
let lastBubbleQuote = "";

function pickRandomQuote(list) {
  if (!Array.isArray(list) || list.length === 0) return "";
  if (list.length === 1) {
    lastBubbleQuote = list[0];
    return list[0];
  }

  let quote = list[Math.floor(Math.random() * list.length)];
  if (quote === lastBubbleQuote) {
    const filtered = list.filter((item) => item !== lastBubbleQuote);
    quote = filtered[Math.floor(Math.random() * filtered.length)];
  }

  lastBubbleQuote = quote;
  return quote;
}

function handleBubblePoke(part = "default") {

  if (Math.random() >= 0.4) {
    return;
  }
  pokeCount += 1;
  clearTimeout(idleResetTimer);

  idleResetTimer = setTimeout(() => {
    pokeCount = 0;
    idleResetTimer = null;
  }, LILI_BUBBLE_CONFIG.idleResetMs);

  if (pokeCount >= LILI_BUBBLE_CONFIG.pokeThreshold) {
    const quote = pickRandomQuote(LILI_QUOTES_POKE);
    showBubble(quote);
  } else {
    const partQuotes = LILI_QUOTES_BY_PART[part] || LILI_QUOTES_BY_PART.default;
    const quote = pickRandomQuote(partQuotes);
    showBubble(quote);
  }

  if (Math.random() < 0.4) {
    playRandomBubbleSound();
  }
}

  
 
// ==========================================  
// 11. FALLING  
// ==========================================  

function stopFalling() {  
    if (fallAnimationId !== null) {  
        cancelAnimationFrame(fallAnimationId);  
        fallAnimationId = null;  
    }  
    velocityY = 0;  
    hitboxes.style.pointerEvents = "auto";  
}  

function startSittingFall(onComplete) {  
    stopSittingFall();  
    stopStandingTimer();  
    stopHandWaveAnimation();  
    
    setPose("sittingFall");  
  
    hitboxes.style.pointerEvents = "auto";  

    sittingFallTimer = setTimeout(() => {  
        sittingFallTimer = null;  

        if (  
            petState.isDragging ||  
            petState.pose !== "sittingFall" ||  
            !petState.isVisible   
        ) {  
            return;  
        }  

        setPose("standing");  

        standingTimer = setTimeout(() => {  
            standingTimer = null;  

            if (  
                petState.isDragging ||  
                petState.interaction !== null ||  
                petState.pose !== "standing" ||  
                !petState.isVisible  
            ) {  
                return;  
            }  

            if (typeof onComplete === "function") {  
                onComplete();  
            }  
        }, 1000);  

    }, 1500);  
}  

function startFalling() {  
    stopFalling();  
    stopSittingFall();  
    stopHandWaveAnimation();  

    setPose("falling");  
    hitboxes.style.pointerEvents = "none";  

    const step = () => {  
        if (petState.isDragging || !petState.isVisible) {  
            fallAnimationId = null;  
            return;  
        }  

        const rect = liliana.getBoundingClientRect();  

        const maxTop = Math.max(  
            0,  
            window.innerHeight - rect.height  
        );  

        velocityY += GRAVITY;  

        let nextTop = rect.top + velocityY;  

        if (nextTop >= maxTop) {  
            nextTop = maxTop;  

            liliana.style.top = `${nextTop}px`;  

            stopFalling();  

            startSittingFall(() => {  
                startWalking();  
                resetIdleTimer();  
            });  

            return;  
        }  

        liliana.style.top = `${nextTop}px`;  

        fallAnimationId = requestAnimationFrame(step);  
    };  

    fallAnimationId = requestAnimationFrame(step);  
}  

// ==========================================  
// 12. WALKING  
// ==========================================  

function canWalk() {  
    return (  
        !petState.isDragging &&  
        !petState.isSleeping &&  
        !petState.isWakingUp &&  
        fallAnimationId === null &&  
        sittingFallTimer === null &&  
        standingTimer === null &&  
        petState.interaction === null &&  
        petState.pose !== "sitting" &&  
        petState.pose !== "sittingFall" &&  
        handWaveIntervalId === null &&  
        handWaveTimeoutId === null &&  
        petState.isVisible  
    );  
}  

function stopWalking(nextPose = null) {  
    if (walkAnimationId !== null) {  
        cancelAnimationFrame(walkAnimationId);  
        walkAnimationId = null;  
    }  

    clearTimeout(walkDecisionTimer);  
    walkDecisionTimer = null;  

    petState.direction = "idle";  

    if (nextPose) {  
        setPose(nextPose);  
    }  
}  

function scheduleNextWalkStep() {  
    clearTimeout(walkDecisionTimer);  

    walkDecisionTimer = setTimeout(() => {  
        if (!canWalk()) return;  

        if (Math.random() < 0.5) {  
            stopWalking("standing");  

            walkDecisionTimer = setTimeout(() => {  
                startWalking();  
            }, 10000);  

        } else {  
            const directions = ["left", "right"];  

            petState.direction =  
                directions[Math.floor(Math.random() * directions.length)];  

            setPose(petState.direction);  

            startWalking();  
        }  

    }, 4000);  
}  

function startWalking() {  
    stopWalking();  

    if (!canWalk()) return;  

    if (  
        petState.direction !== "left" &&  
        petState.direction !== "right"  
    ) {  
        petState.direction =  
            Math.random() < 0.5 ? "left" : "right";  
    }  

    setPose(petState.direction);  

    const currentRect = liliana.getBoundingClientRect();  

    liliana.style.transform = "none";  
    liliana.style.left = `${currentRect.left}px`;  

    scheduleNextWalkStep();  

    const step = () => {  
        if (  
            !canWalk() ||  
            (  
                petState.direction !== "left" &&  
                petState.direction !== "right"  
            )  
        ) {  
            walkAnimationId = null;  
            return;  
        }  

        const rect = liliana.getBoundingClientRect();  

        const maxLeft = Math.max(  
            0,  
            window.innerWidth - rect.width  
        );  

        const delta =  
            petState.direction === "right"  
                ? WALK_SPEED  
                : -WALK_SPEED;  

        let nextLeft = rect.left + delta;  

        if (nextLeft <= 0) {  
            nextLeft = 0;  

            petState.direction = "right";  

            setPose("right");  

        } else if (nextLeft >= maxLeft) {  
            nextLeft = maxLeft;  

            petState.direction = "left";  

            setPose("left");  
        }  

        liliana.style.left = `${nextLeft}px`;  

        walkAnimationId = requestAnimationFrame(step);  
    };  

    walkAnimationId = requestAnimationFrame(step);  
}  

// ==========================================  
// 13. AUDIO MANAGER  
// ==========================================  

const helloAudio = new Audio(  
    assetUrl("asset/sound/hello.mp3")  
);  

helloAudio.volume = 1;  

let audioCtx = null;  
let gainNode = null;  
let isConnected = false;  

function ensureAudioGraph() {  
    if (isConnected) return;  

    const AudioContextClass =  
        window.AudioContext ||  
        window.webkitAudioContext;  

    if (!AudioContextClass) return;  

    audioCtx = new AudioContextClass();  

    const audioSource =  
        audioCtx.createMediaElementSource(helloAudio);  

    gainNode = audioCtx.createGain();  

    gainNode.gain.value = 1.2;  

    audioSource.connect(gainNode);  
    gainNode.connect(audioCtx.destination);  

    isConnected = true;  
}  

function playHelloSound() {  
    try {  
        ensureAudioGraph();  

        if (audioCtx && audioCtx.state === "suspended") {  
            audioCtx.resume();  
        }  

        helloAudio.currentTime = 0;  

        const playPromise = helloAudio.play();  

        if (  
            playPromise &&  
            typeof playPromise.catch === "function"  
        ) {  
            playPromise.catch((err) => {  
                console.warn(  
                    "Audio playback blocked or failed:",  
                    err  
                );  
            });  
        }  

    } catch (err) {  
        console.warn("Audio error:", err);  
    }  
}  

// ========================================  
// 14. HAND WAVE  
// ==========================================  

function canWaveHand() {  
    return (  
        petState.interaction === null &&  
        !petState.isSleeping &&  
        !petState.isWakingUp &&  
        !petState.isDragging &&  
        petState.isVisible  
    );  
}  

function stopHandWaveAnimation(autoWalk = false) {  
    if (handWaveIntervalId !== null) {  
        clearInterval(handWaveIntervalId);  
        handWaveIntervalId = null;  
    }  

    if (handWaveTimeoutId !== null) {  
        clearTimeout(handWaveTimeoutId);  
        handWaveTimeoutId = null;  
    }  

    handWaveFrameIndex = 0;  

    if (autoWalk && canWalk()) {  
        petState.action = null;  
        setPose("standing");  
        startWalking();  
    }  
}  

function startHandWaveAnimation() {  
    stopHandWaveAnimation(false);  
    stopWalking();  

    if (!canWaveHand()) return;  

    setPose("standing");  

    petState.direction = "idle";  

    petState.action = "hello";  

    handWaveFrameIndex = 0;  

    petImage.src = handWaveFrames[0];  

    applyScale(imageScale.standing);  

    playHelloSound();  

    handWaveIntervalId = setInterval(() => {  
        if (!canWaveHand()) {  
            stopHandWaveAnimation(false);  
            return;  
        }  

        handWaveFrameIndex =  
            (handWaveFrameIndex + 1) % handWaveFrames.length;  

        petImage.src = handWaveFrames[handWaveFrameIndex];  

        applyScale(imageScale.standing);  

    }, HAND_WAVE_FRAME_INTERVAL_MS);  

    handWaveTimeoutId = setTimeout(() => {  
        stopHandWaveAnimation(true);  
    }, HAND_WAVE_DURATION_MS);  
}  

// ==========================================  
// 15. INTERACTION  
// ==========================================  

function interact(action) {  
    const imagePath = interactionImages[action];  

    if (!imagePath) {  
        console.error("Unknown interaction:", action);  
        return;  
    }  

    clearTimeout(interactionTimer);  

    stopWalking();  
    stopSittingAnimation();  
    stopHandWaveAnimation();  

    petState.action = "interaction";  
    petState.interaction = action;  

    petImage.src = imagePath;  

    applyScale(imageScale.interaction);  

    liliana.classList.add("interacting");  
    petVisual.classList.add("interacting");  

    interactionTimer = setTimeout(() => {  
        interactionTimer = null;  

        petState.interaction = null;  
        petState.action = null;  

        liliana.classList.remove("interacting");  
        petVisual.classList.remove("interacting");  

        setPose("standing");  

        resetIdleTimer();  
        startWalking()

    }, 4000);  
}  

function stopInteraction() {  
    clearTimeout(interactionTimer);  
    interactionTimer = null;  

    petState.interaction = null;  

    liliana.classList.remove("interacting");  
    petVisual.classList.remove("interacting");  
}  

// ==========================================  
// 16. SLEEP MANAGER  
// ==========================================  

function playSleepFrame(index = 0) {  
    if (!petState.isSleeping) return;  

    petImage.src = sleepFrames[index];  

    applyScale(imageScale.sleep);  

    if (index >= sleepFrames.length - 1) {  
        return;  
    }  

    sleepFrameTimeoutId = setTimeout(() => {  
        sleepFrameTimeoutId = null;  
        playSleepFrame(index + 1);  
    }, SLEEP_FRAME_DURATION);  
}  

function startSleeping() {  
      
    if (  
        petState.isSleeping ||  
        petState.isWakingUp ||  
        petState.isDragging ||  
        !petState.isVisible  
    ) {  
        return;  
    }  

    if (  
        fallAnimationId !== null ||  
        sittingFallTimer !== null ||  
        standingTimer !== null ||  
        petState.interaction !== null ||  
        handWaveIntervalId !== null  
    ) {  
        resetIdleTimer();  
        return;  
    }  
    stopWalking();  
    stopSittingAnimation();  
    stopSittingFall();  
    stopStandingTimer();  
    stopHandWaveAnimation();  
    stopFalling();  

    stopInteraction();  

    petState.isSleeping = true;  
    petState.action = "sleeping";  
    petState.pose = "sleeping";  
    petState.direction = "idle";  

    liliana.className = "pet sleeping";  
    petVisual.className = "pet sleeping";  

    playSleepFrame(0);  
    saveLilianaState();
}  

// ==========================================  
// 17. WAKE MANAGER  
// ==========================================  

function playWakingUp(onComplete = () => {}) {  
    clearTimeout(wakingUpTimer);  

    petState.pose = "wakingUp";  

    petState.direction = "idle";  

    liliana.className = "pet wakingUp";  
    petVisual.className = "pet wakingUp";  

    applyScale(imageScale.sleep);  

    let frameIndex = 0;  

    function playFrame() {  
        petImage.src = wakingUpFrames[frameIndex];  

        if (frameIndex >= wakingUpFrames.length - 1) {  
            wakingUpTimer = setTimeout(() => {  
                wakingUpTimer = null;  
                onComplete();  
            }, 1200);  

            return;  
        }  

        frameIndex++;  

        wakingUpTimer = setTimeout(playFrame, 200);  
    }  

    playFrame();  
}  

function wakeFromSleep() {  
    if (  
        !petState.isSleeping ||  
        petState.isWakingUp  
    ) {  
        return;  
    }  

    stopIdleTimer();  
    stopSleepSequence();  

    petState.isSleeping = false;  
    petState.isWakingUp = true;  
    petState.action = "wakingUp";  

    stopSittingAnimation();  
    stopWalking();  
    stopHandWaveAnimation();  

    playWakingUp(() => {  
        if (!petState.isVisible || petState.isDragging) return;  

        setPose("standing");  

          
        wakeTransitionTimer = setTimeout(() => {  
            wakeTransitionTimer = null;  

            if (!petState.isVisible || petState.isDragging) return;  

             
             
            petState.isWakingUp = false;  
            petState.action = null;  

            const action = pendingAction;  

            pendingAction = null;  

            if (action) {  
                action();  
            } else {  
                resetIdleTimer();  
            }  

        }, 700);  
    });  
}  

function cancelWakeSequence() {  
    clearTimeout(wakingUpTimer);  
    clearTimeout(wakeTransitionTimer);  

    wakingUpTimer = null;  
    wakeTransitionTimer = null;  

    pendingAction = null;  

    petState.isWakingUp = false;  
}  

// ==========================================  
// 18. IDLE TIMER  
// ==========================================  

function resetIdleTimer() {  
    stopIdleTimer();  

    if (  
        petState.isSleeping ||  
        petState.isWakingUp ||  
        petState.isDragging ||  
        !petState.isVisible  
    ) {  
        return;  
    }  

    idleTimeoutId = setTimeout(() => {  
        startSleeping();  
    }, IDLE_SLEEP_DELAY);  
}  

// ==========================================  
// 19. ACTION MANAGER  
// ==========================================  

const ACTION_CONFIG = {  
    click: true,  
    toggleSit: true,  
    hello: true  
};  

function executeAction(actionName, payload = {}) {  
    if (!ACTION_CONFIG[actionName]) return;  

    if (  
        petState.isDragging ||  
        !petState.isVisible  
    ) {  
        return;  
    }  

    const run = () => {  
        if (  
            petState.isDragging ||  
            !petState.isVisible ||
            fallAnimationId !== null
        ) {  
            return;  
        }  
        resetIdleTimer();  
        stopInteraction();  
        stopSittingFall();  
        stopStandingTimer();  

        switch (actionName) {  
            case "click": {  
                stopWalking();  
                stopSittingAnimation();  
                stopHandWaveAnimation();  
           
                interact(payload.action); 

                saveLilianaState();
              
                break;  
            }  

            case "toggleSit": {  
                stopWalking();  
                stopSittingAnimation();  

                const nextPose =  
                    petState.pose === "sitting"  
                        ? "standing"  
                        : "sitting";  

                setPose(nextPose);  

                if (nextPose === "sitting") {  
                    startSittingAnimation();  
                } else {  
                    startWalking();  
                }  

                petState.action = null;  

                resetIdleTimer();  
              
                saveLilianaState()
              
                break;  
            }  

            case "hello": {  
                stopWalking();  
                stopSittingAnimation();  
                stopHandWaveAnimation();  

                startHandWaveAnimation();  
                
                resetIdleTimer();  
                saveLilianaState();
              
                break;  
            }  
        }  
    };  

    if (petState.isWakingUp) {  
        pendingAction = run;  
        return;  
    }  

    if (petState.isSleeping) {  
        pendingAction = run;  
        wakeFromSleep();  
        return;  
    }  

    run();  
}  

// ==========================================  
// 20. POINTER / DRAG  
// ==========================================  

let isPointerDown = false;  

let startX = 0;  
let startY = 0;  

let offsetX = 0;  
let offsetY = 0;  

function beginDrag() {  
    resetBubbleState();  
    stopIdleTimer();  
    stopSleepSequence();  
    cancelWakeSequence();  

    stopInteraction();  

    stopSittingAnimation();  
    stopSittingFall();  
    stopHandWaveAnimation();  
    stopStandingTimer();  
    stopWalking();  

    petState.isSleeping = false;  
    petState.isWakingUp = false;  
    clearTimeout(dragResetTimer);  
    wasDragged = true;  
    petState.isDragging = true;  
    petState.action = "drag";  

    setPose("dragging");  

    const petRect = liliana.getBoundingClientRect();  

    liliana.style.transform = "none";  
    liliana.style.bottom = "auto";  
    liliana.style.left = `${petRect.left}px`;  
    liliana.style.top = `${petRect.top}px`;  

    liliana.classList.add("dragging");  
    petVisual.classList.add("dragging");  
}  

petVisual.addEventListener("pointerdown", (event) => {  
if (  
    event.button !== 0 &&  
    event.pointerType === "mouse"  
) {  
    return;  
}  

if (  
    !petState.isVisible ||  
    isPointerDown  
) {  
    return;  
}  

const visualRect = petVisual.getBoundingClientRect();  

if (  
    event.clientX < visualRect.left ||  
    event.clientX > visualRect.right ||  
    event.clientY < visualRect.top ||  
    event.clientY > visualRect.bottom  
) {  
    return;  
}  

const petRect = liliana.getBoundingClientRect();  

isPointerDown = true;  

petState.isDragging = false;  

startX = event.clientX;  
startY = event.clientY;  

offsetX = event.clientX - petRect.left;  
offsetY = event.clientY - petRect.top;  

event.preventDefault();

});
window.addEventListener("pointermove", (event) => {
if (!isPointerDown) return;

const moveX = Math.abs(event.clientX - startX);  
    const moveY = Math.abs(event.clientY - startY);  

    if (  
        !petState.isDragging &&  
        (  
            moveX > DRAG_THRESHOLD ||  
            moveY > DRAG_THRESHOLD  
        )  
    ) {  
        beginDrag();  
    }  

    if (!petState.isDragging) return;  

    const petRect = liliana.getBoundingClientRect();  

    const maxLeft = Math.max(  
        0,  
        window.innerWidth - petRect.width  
    );  

    const maxTop = Math.max(  
        0,  
        window.innerHeight - petRect.height  
    );  

    const nextLeft = Math.min(  
        Math.max(0, event.clientX - offsetX),  
        maxLeft  
    );  

    const nextTop = Math.min(  
        Math.max(0, event.clientY - offsetY),  
        maxTop  
    );  

    liliana.style.left = `${nextLeft}px`;  
    liliana.style.top = `${nextTop}px`;  
});  

function stopDrag() {  
    if (!isPointerDown) return;  

    isPointerDown = false;  
     
    liliana.classList.remove("dragging");  
    petVisual.classList.remove("dragging");  
      
    if (petState.isDragging) {  
        petState.isDragging = false;  
        petState.action = null;  
        saveLilianaState();
      dragResetTimer = setTimeout(() => {  
         wasDragged = false;  
         dragResetTimer = null;  
}     , 300);  
        setTimeout(() => {  
            if (!petState.isVisible) return;  

            stopWalking();  
            
            startFalling();  
              

        }, 0);  

    } else {  
        resetIdleTimer();  
    }  
}  

window.addEventListener("pointerup", stopDrag);  
window.addEventListener("pointercancel", stopDrag);  

// Chặn click phát sinh sau thao tác kéo  
hitboxes.addEventListener("click", (event) => {  
  if (wasDragged || petState.isDragging) {  
    event.preventDefault();  
    event.stopImmediatePropagation();  
  }  
}, true);  

// ==========================================  
// 21. CLICK / DOUBLE CLICK  
// ==========================================  

hitboxes.addEventListener("click", (event) => {  
    const action = event.target.dataset.action;  

    if (!action) return;  

    if (petState.isDragging) return;  

        handleBubblePoke(action);  
        executeAction("click", {  
            action  
        });  

     
});  

 
// ==============================≈===≈=======
// 22. LOCAL MEMORY
// ==≈=======================================

  const LILI_STORAGE_KEY = "lilianaState";

function saveLilianaState() {
  if (
    typeof chrome === "undefined" ||
    !chrome.storage ||
    !chrome.storage.local
  ) {
    return;
  }

  const rect = liliana.getBoundingClientRect();
  const payload = {
    left: Math.round(rect.left),
    isSitting: petState.pose === "sitting",
    isVisible: Boolean(petState.isVisible)
  };

  chrome.storage.local.set({ [LILI_STORAGE_KEY]: payload });
}

function applySavedLilianaState(onDone) {
  if (
    typeof chrome === "undefined" ||
    !chrome.storage ||
    !chrome.storage.local
  ) {
    liliana.style.opacity = "1";
    if (typeof onDone === "function") onDone(false);
    return;
  }
 
  chrome.storage.local.get([LILI_STORAGE_KEY], (result) => {
    const saved = result?.[LILI_STORAGE_KEY];
    if (!saved) {
      liliana.style.opacity = "1";
      if (typeof onDone === "function") onDone(false);
      return;
    }
    
    if (typeof saved.left === "number") {
      const rect = liliana.getBoundingClientRect();
      const petWidth = rect.width || 120;
      const maxLeft = Math.max(0, window.innerWidth - petWidth);
      const clampedLeft = Math.min(Math.max(0, saved.left), maxLeft);

      liliana.style.right = "auto";
      liliana.style.transform = "none";
      liliana.style.left = `${clampedLeft}px`;
    }

    if (saved.isVisible === false) {
      cancelAllAnimations();
      petState.isVisible = false;
      liliana.style.display = "none";
      if (typeof onDone === "function") onDone(true);
      return;
    }

    liliana.style.display = "";
    petState.isVisible = true;

    if (saved.isSitting) {
      stopWalking();
      setPose("sitting");
      startSittingAnimation();
      resetIdleTimer();
    } else {
      setPose("standing");
      startWalking();
      resetIdleTimer();
    }

    requestAnimationFrame(() => {
      liliana.style.transition = "";
      liliana.style.opacity = "1";
    });
      
    if (typeof onDone === "function") onDone(true);
  });
}

// ==========================================  
// 23. RESIZE  
// ==========================================  

window.addEventListener("resize", () => {  
    if (!petState.isVisible) return;  

    const rect = liliana.getBoundingClientRect();  

    const maxLeft = Math.max(  
        0,  
        window.innerWidth - rect.width  
    );  

    const maxTop = Math.max(  
        0,  
        window.innerHeight - rect.height  
    );  

    if (liliana.style.left !== "") {  
        const clampedLeft = Math.min(  
            Math.max(0, rect.left),  
            maxLeft  
        );  

        liliana.style.left = `${clampedLeft}px`;  
    }  

    if (liliana.style.top !== "") {  
        const clampedTop = Math.min(  
            Math.max(0, rect.top),  
            maxTop  
        );  

        liliana.style.top = `${clampedTop}px`;  

        if (  
            !petState.isDragging &&  
            fallAnimationId === null &&  
            sittingFallTimer === null &&  
            clampedTop < maxTop - 1  
        ) {  
            stopIdleTimer();  
            stopSleepSequence();  
            cancelWakeSequence();  

            petState.isSleeping = false;  

            startFalling();  
        }  
    }  
});  

 
function cancelAllAnimations() {  
    resetBubbleState();  
    stopWalking();  
    stopSittingAnimation();  
    stopSittingFall();  
    stopStandingTimer();  
    stopHandWaveAnimation();  
    stopFalling();  

    stopSleepSequence();  
    stopIdleTimer();  

    stopInteraction();  
    cancelWakeSequence();  

    petState.isDragging = false;  
    petState.isSleeping = false;  
    petState.isWakingUp = false;  

    petState.action = null;  
    petState.direction = "idle";  
}  

function summonLiliana() {  
    liliana.style.display = "";  
    petState.isVisible = true;  

    cancelAllAnimations();  

    const rect = liliana.getBoundingClientRect();  

    const centerLeft = Math.max(  
        0,  
        (window.innerWidth - rect.width) / 2  
    );  

    const startTop = Math.max(  
        0,  
        Math.min(80, window.innerHeight - rect.height)  
    );  

    liliana.style.transform = "none";  
    liliana.style.bottom = "auto";  

    liliana.style.left = `${centerLeft}px`;  
    liliana.style.top = `${startTop}px`;  

    startFalling();  
    saveLilianaState();
}  

function toggleVisibility() {  
    const isHidden = liliana.style.display === "none";  

    if (!isHidden) {  
        cancelAllAnimations();  

        petState.isVisible = false;  

        liliana.style.display = "none";  
      
        saveLilianaState()

    } else {  
        liliana.style.display = "";  

        petState.isVisible = true;  

        petState.pose = "standing";  

        setPose("standing");  
      
        saveLilianaState()
      
        resetIdleTimer();  
    }  
}  

if (  
    typeof chrome !== "undefined" &&  
    chrome.runtime &&  
    chrome.runtime.onMessage  
) {  
    chrome.runtime.onMessage.addListener((msg) => {  
        if (!msg?.type) return;  

        switch (msg.type) {  
            case "LILIANA_TOGGLE_VISIBLE": {  
                toggleVisibility();  
                break;  
            }  

            case "LILIANA_SUMMON": {  
                summonLiliana();  
                break;  
            }  

            case "LILIANA_TOGGLE_SIT": {  
                if (!petState.isVisible) {  
                    liliana.style.display = "";  
                    petState.isVisible = true;  
                }  
              
                if (fallAnimationId !== null || handWaveTimeoutId !== null) return;
              
                stopFalling();  
                stopSittingFall();  
                stopStandingTimer();  

                executeAction("toggleSit");  

                break;  
            }  

            case "LILIANA_SLEEP_NOW": {  
                stopIdleTimer();  
                startSleeping();  
                break;  
            }  

            case "LILIANA_HELLO": {  
                if (!petState.isVisible) {  
                    liliana.style.display = "";  
                    petState.isVisible = true;  
                }  
   
                stopFalling();  
                stopSittingFall();  

                handleBubblePoke()
                executeAction("hello");  

                break;  
            }  
        }  
    });  
}  


applySavedLilianaState((restored) => { 
  if (!restored) resetIdleTimer(); 
})

}

if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", initLiliana);
} else {
initLiliana();
}
