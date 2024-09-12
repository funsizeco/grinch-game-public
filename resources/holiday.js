const countDownSound = new Audio('./resources/gg/count.mp3');
countDownSound.volume = 0.35;
const buttonPress = new Audio('./resources/gg/button.mp3');
buttonPress.volume = 0.35;
const steal = new Audio('./resources/gg/steal.mp3');
steal.volume = 0.35;
const walk = new Audio('./resources/gg/walk.mp3');
walk.volume = 0.35;
walk.loop = true;
const walkfast = new Audio('./resources/gg/walkfast.mp3');
walkfast.volume = 0.35;
walkfast.loop = true;
const walkslow = new Audio('./resources/gg/walkslow.mp3');
walkslow.volume = 0.35;
walkslow.loop = true;
const smoosh = new Audio('./resources/gg/smoosh.mp3');
smoosh.volume = 0.35;
const doublepoints = new Audio('./resources/gg/doublepoints.mp3');
doublepoints.volume = 0.35;
const speedup = new Audio('./resources/gg/speedup.mp3');
speedup.volume = 0.35;
const speeddown = new Audio('./resources/gg/speeddown.mp3');
speeddown.volume = 0.35;
const uberon = new Audio('./resources/gg/uberon.mp3');
uberon.volume = 0.35;
const uberoff = new Audio('./resources/gg/uberoff.mp3');
uberoff.volume = 0.35;
const amber = new Audio('./resources/gg/amber.mp3');
amber.volume = 0.75;
const STORAGE_KEY_MODE = 'fnsz_gg_classic';
const STORAGE_KEY_HSCORE_C = 'fnsz_gg_hscorec';
const STORAGE_KEY_HSCORE_U = 'fnsz_gg_hscoreu';

const random = (min, max, makeInt = true) => {
    const val = Math.random() * (max - min) + min;
    return (makeInt ? Math.floor(val) : val);
};

const areColliding = (iBB, gBB) => {
    return (iBB.left < gBB.left + gBB.width &&
        iBB.left + iBB.width > gBB.left &&
        iBB.top < gBB.top + gBB.height &&
        iBB.height + iBB.top > gBB.top);
};

const getFibNum = (num) => {
    var x = 3;
    var y = 5;
    while(num>x+y){
        const temp = y;
        y = x+y;
        x = temp;
    }
    return y;
}

const walkBuffDuration = 2250;
const pointBuffDuration = 1500;
const buffProbability = 0.2;
const speedBuffProbability = 0.65;
const fallSpeed = {min: 1.5, max: 15};
const itemDropWait = {min: 25, max: 175};
const walkSpeeds = {reg: 2, fast: 1.2, slow: 7};
const treeDropProbabilityThreshold = 50;
const baseTreeDropProbability = 0.25;
const maxTreeDropProbability = 0.95;
const treeDropWait = {min: 30, max: 200};
const fibFloor = 50;

var grinch, grinchSmoosh, grinchSmooshWidth, grinchLegs, grinchBag, grinchWidth, board, boardWidth, boardLeft, boardBottom, highScoreList, gameCountDown, walkInterval, gBB, currentWalkBuffDuration, currentPointBuffDuration, togglePlay, toggleReplay, isClassic;
var items = [];
var currentItemDropWait = 0;
var currentTreeDropWait = 0;
var maxItemDropWait = 0;
var maxTreeDropWait = 0;
var treeDropProbability = baseTreeDropProbability;
var snowStep = 0;
var maxSnowStep = 1;
var smStep = 0;
var maxSMStep = 5;
var currentScore = 0;
var highScore = 0;
var walkStep = 0;
var maxWalkSteps = 2;
var walkReady = false;
var firstTime = true;
var gameReady = false;
var gbToggle = 0;
var currentPointValue = 1;
var currentWalkSpeed = walkSpeeds.reg;
var currentWalkSound = walk;
var isHundoStart = false;

window.addEventListener('load', () => {
    const storageVal = localStorage.getItem(STORAGE_KEY_MODE);
        if (storageVal == null) {
            isClassic = true;
            localStorage.setItem(STORAGE_KEY_MODE, (isClassic ? 1 : 0));
        }
        else { isClassic = (storageVal == 1 ? true : false); }
        highScoreList = document.querySelector('.highscore-list');
        grinch = document.querySelector('.grinch');
        grinchSmoosh = document.querySelector('.grinchs');
        grinchSmooshWidth = grinchSmoosh.getBoundingClientRect().width;
        grinchLegs = document.querySelector('.grinch-legs');
        grinchBag = document.querySelector('.grinch-bag');
        grinchWidth = grinch.getBoundingClientRect().width;
        board = document.querySelector('.grinch-game');
        boardBottom = board.getBoundingClientRect().bottom;
        boardWidth = board.getBoundingClientRect().width;
        boardLeft = board.getBoundingClientRect().left;
        togglePlay = document.querySelector('#toggle-play');
        toggleReplay = document.querySelector('#toggle-replay');
        togglePlay.addEventListener('click', () => {
            updateUberModeUI();
        });
        toggleReplay.addEventListener('click', () => {
            updateUberModeUI();
        });
        document.querySelector('#btn-play-hundo').addEventListener('click', () => {
            buttonPress.play();
            setTimeout(()=>{
                handleGameStart(true);
            }, 600);
        });
        document.querySelector('#btn-replay-hundo').addEventListener('click', () => {
            buttonPress.play();
            setTimeout(()=>{
                handleGameRestart(true);
            }, 600);
        });
        document.querySelector('#btn-play').addEventListener('click', () => {
            buttonPress.play();
            setTimeout(()=>{
                handleGameStart();
            }, 600);
        });
        document.querySelector('#btn-replay').addEventListener('click', () => {
            buttonPress.play();
            setTimeout(()=>{
                handleGameRestart();
            }, 600);
        });
        
        getHighScore().then(()=>{
            initHundoButtons();
        });
          initHundoButtons();
          updateUberModeUI(true);
          window.requestAnimationFrame(grinchTick);
          walkReady = true;
});

const updateUberModeUI = (justInit=false) => {
    if(!justInit){
        isClassic = !isClassic;
        localStorage.setItem(STORAGE_KEY_MODE, (isClassic ? 1 : 0));
        if(isClassic) { uberoff.play(); }
        else { uberon.play();  }
    }
    if(isClassic){
        togglePlay.classList.remove('toggle-on');
        togglePlay.classList.add('toggle-off');
        document.querySelector('#toggle-items-play').style.display = 'none';
        toggleReplay.classList.remove('toggle-on');
        toggleReplay.classList.add('toggle-off');
        document.querySelector('#toggle-items-replay').style.display = 'none';
    }
    else {
        togglePlay.classList.add('toggle-on');
        togglePlay.classList.remove('toggle-off');
        document.querySelector('#toggle-items-play').style.display = 'flex';
        toggleReplay.classList.add('toggle-on');
        toggleReplay.classList.remove('toggle-off');
        document.querySelector('#toggle-items-replay').style.display = 'flex';
    }
    getHighScore().then(()=>{
        initHundoButtons();
    });
};

window.addEventListener('resize', () =>{
    if(!board){return;}
    boardBottom = board.getBoundingClientRect().bottom;
    boardWidth = board.getBoundingClientRect().width;
    boardLeft = board.getBoundingClientRect().left;
});

async function getHighScore(){
    highScore = localStorage.getItem((isClassic ? STORAGE_KEY_HSCORE_C : STORAGE_KEY_HSCORE_U));
    if(highScore == null) { 
        highScore = 0; 
        localStorage.setItem((isClassic ? STORAGE_KEY_HSCORE_C : STORAGE_KEY_HSCORE_U), highScore);
    }
    document.getElementById('cHS').innerHTML = highScore;
  }

  async function updateHighScore(){
    if(currentScore <= highScore) { return; }
    highScore = currentScore;
    document.getElementById('cHS').innerHTML = highScore;
    localStorage.setItem((isClassic ? STORAGE_KEY_HSCORE_C : STORAGE_KEY_HSCORE_U), highScore);
  }

  const initHundoButtons = () => {
    if(highScore >= fibFloor) {
        const fibNum = getFibNum(highScore);
        document.querySelector('#btn-play-hundo').style.display = 'inline';
        document.querySelector('#btn-play-hundo-val').innerHTML = fibNum;
        document.querySelector('#btn-replay-hundo').style.display = 'inline';
        document.querySelector('#btn-replay-hundo-val').innerHTML = fibNum;
    }
    else {
        document.querySelector('#btn-play-hundo').style.display = 'none';
        document.querySelector('#btn-replay-hundo').style.display = 'none';
    }
  }

var leftPressed = false;
var rightPressed = false;
var shouldGoLeft = false;
var shouldGoRight = false;
var shouldStop = false;
var anim, animLeg, animBag;
window.addEventListener('keydown', (e) => {
    if(!grinch) { return; }
    if(!walkReady) { return; }
    if(e.key != 'ArrowRight' && e.key != 'ArrowLeft') { return; }
    if(e.key == 'ArrowRight'){
        if(!rightPressed) { 
            shouldGoRight = true;  
            document.querySelector('.grinchl').style.opacity = 0;
            document.querySelector('.grinchr').style.opacity = 1;
            document.querySelector('.grinchc').style.opacity = 0;
            grinchBag.style.bottom = '15px';
            grinchBag.style.left = '73px';
            stopGrinchWalk();
            walkGrinch();
        }
        rightPressed = true;
    }
    else if(e.key == 'ArrowLeft'){
        if(!leftPressed) { 
            shouldGoLeft = true; 
            document.querySelector('.grinchl').style.opacity = 1;
            document.querySelector('.grinchr').style.opacity = 0;
            document.querySelector('.grinchc').style.opacity = 0;
            grinchBag.style.bottom = '15px';
            grinchBag.style.left = '-33px';
            stopGrinchWalk();
            walkGrinch();
        }
        leftPressed = true;
    }
});

window.addEventListener('keyup', (e) => {
    if(!grinch) { return; }
    if(e.key == 'ArrowRight'){
        rightPressed = false;
        if(!leftPressed) { shouldStop = true; }
        else { 
            shouldGoLeft = true; 
            document.querySelector('.grinchl').style.opacity = 1;
            document.querySelector('.grinchr').style.opacity = 0;
            document.querySelector('.grinchc').style.opacity = 0;
            grinchBag.style.bottom = '15px';
            grinchBag.style.left = '-33px';
        }
    }
    else if(e.key == 'ArrowLeft'){
        leftPressed = false;
        if(!rightPressed) { shouldStop = true; }
        else { 
            shouldGoRight = true; 
            document.querySelector('.grinchl').style.opacity = 0;
            document.querySelector('.grinchr').style.opacity = 1;
            document.querySelector('.grinchc').style.opacity = 0;
            grinchBag.style.bottom = '15px';
            grinchBag.style.left = '73px';
        }
    }
    if(!rightPressed && !leftPressed) {
        shouldStop = true;
        document.querySelector('.grinchl').style.opacity = 0;
        document.querySelector('.grinchr').style.opacity = 0;
        document.querySelector('.grinchc').style.opacity = 1;
        grinchBag.style.bottom = '5px';
        grinchBag.style.left = '23px';
        stopGrinchWalk();
    }
});

var amberAnim;
const handleAmber = () => {
    amber.play();
    gsap.to(document.querySelector('.amber'), {opacity: 1, duration: 0.25});
    amberAnim = gsap.to(document.querySelector('.amber-1'), {opacity: 0, duration: 0.75, repeat: -1, yoyo: true});
    setTimeout(()=>{
        amberAnim.kill();
        gsap.to(document.querySelector('.amber'), {opacity: 0, duration: 0.25});
    }, 5500);
}

const updateScore = (isReset = false) => {
    if(isReset) { 
        if(isHundoStart) { currentScore = getFibNum(highScore); }
        else { currentScore = 0; } 
    }
    else { 
        currentScore += currentPointValue; 
        if(currentScore == 311) { handleAmber(); }
        if(treeDropProbability < maxTreeDropProbability){
            const floorVal = Math.floor(currentScore/treeDropProbabilityThreshold) - 1;
            const probMod = floorVal / 10;
            treeDropProbability = Math.min(Math.max(baseTreeDropProbability, baseTreeDropProbability + probMod), maxTreeDropProbability);
        }
    }
    document.getElementById('cS').innerHTML = currentScore;
}

const handleShouldDropItem = () => {
    if(Math.random() < 0.98) {
        const item = document.createElement('div');
        item.id = 'item' + items.length;
        item.classList.add('pressie');
        const pType = random(1, 12);
        item.classList.add('p'+pType);   
        dropItem(item);
    }
    handleShouldDropSpecialItem();
};

const handleShouldDropTree = () => {
    if(Math.random() < treeDropProbability) {
        const item = document.createElement('div');
        item.id = 'item' + items.length;
        item.classList.add('tree');
        dropItem(item);
    }
}

const handleClassicDrop = () => {
    const item = document.createElement('div');
        item.id = 'item' + items.length;
    if(Math.random() < baseTreeDropProbability) {
        item.classList.add('tree');
    }
    else {
        item.classList.add('pressie');
        const pType = random(1, 12);
        item.classList.add('p'+pType);   
    }
    dropItem(item);
}

const handleShouldDropSpecialItem = () => {
    if(Math.random() < buffProbability) {
        const item = document.createElement('div');
        item.classList.add('buff-item');
        if(Math.random() < speedBuffProbability) {
            if(Math.random() < 0.5){
                item.classList.add('buff-fast');
            }
            else {
                item.classList.add('buff-slow');
            }
            dropItem(item);
        }
        else {
            if(currentPointValue != 1) { return; }
            item.classList.add('buff-double');
            dropItem(item);
        }
    }
};

const dropItem = (item) => {
    board.appendChild(item);
    const itemWidth = parseFloat(window.getComputedStyle(item, null).getPropertyValue('width').replace('px',''));
    const itemHeight = parseFloat(window.getComputedStyle(item, null).getPropertyValue('height').replace('px',''));
    item.style.top = `-${itemHeight}px`;
    item.style.left = `${random(-itemWidth*0.5, boardWidth-(itemWidth*0.5)+boardLeft)}px`;
    items[items.length] = {htmlItem: item, width: itemWidth, height: itemHeight, fallSpeed: random(fallSpeed.min,fallSpeed.max)};
};

const removeItem = (p) => {
    p.htmlItem.remove();
    const index = items.indexOf(p);
    if (index > -1) {
        items.splice(index, 1);
    }   
};

const handleGameOver = () => {
    smoosh.play();
    grinchSmoosh.style.opacity = 1;
    grinch.style.opacity = 0;
    grinchLegs.style.opacity = 0;
    grinchBag.style.opacity = 0;
    grinchSmoosh.style.left = `${gBB.left - grinchSmooshWidth}px`;
    document.querySelector('#point-buff').style.opacity = 0;
    document.querySelector('#walk-buff').style.opacity = 0;
    isHundoStart = false;
    gameReady = false;
    walkReady = false;
    currentPointValue = 1;
    currentWalkSpeed = walkSpeeds.reg;
    currentWalkSound.pause();
    currentWalkSound = walk;
    document.querySelector('.game-over').style.display = 'flex';
    items.forEach((p) => {
        p.htmlItem.remove();
    });
    items = [];
    updateHighScore();
    initHundoButtons();
};

const handleGameStart = (isHundo = false) => {
    firstTime = false;
    document.querySelector('.game-start').style.display = 'none';
    document.querySelector('.game-countdown').style.display = 'flex';
    runCountDown();
    if(isHundo) { initForHundoStart(); }
};

const handleGameRestart = (isHundo = false) => {
    grinchSmoosh.style.opacity = 0;
    grinch.style.opacity = 1;
    grinchLegs.style.opacity = 1;
    grinchBag.style.opacity = 1;
    currentItemDropWait = maxItemDropWait;
    currentTreeDropWait = maxTreeDropWait;
    treeDropProbability = baseTreeDropProbability;
    walkReady = true;
    document.querySelector('.game-over').style.display = 'none';
    document.querySelector('.game-countdown').style.display = 'flex';
    runCountDown();
    if(isHundo) { initForHundoStart(); }
};

const runCountDown = () => {
    var count = 3;
    document.querySelector('#countdown').innerHTML = count;
    countDownSound.play();
    gameCountDown = setInterval(()=>{
        if(count == 1) {
            gameReady = true;
            document.querySelector('.game-countdown').style.display = 'none';
            updateScore(true);
            clearInterval(gameCountDown);
        }
        else {
            count--;
            document.querySelector('#countdown').innerHTML = count;
            countDownSound.play();
        }
    }, 750);
};

const initForHundoStart = () => {
    isHundoStart = true;
    const floorVal = Math.floor(currentScore/treeDropProbabilityThreshold) - 1;
    const probMod = floorVal / 10;
    treeDropProbability = Math.min(Math.max(baseTreeDropProbability, baseTreeDropProbability + probMod), maxTreeDropProbability);
};

const grinchTick = () => {
    if(grinch){ gBB = grinchBag.getBoundingClientRect(); }
    if(shouldStop) {
        if(anim){ 
            anim.kill(); 
            animLeg.kill(); 
            animBag.kill();
        }
        shouldStop = false;
    }
    else if (shouldGoLeft) {
        if(anim){ 
            anim.kill(); 
            animLeg.kill(); 
            animBag.kill();
        }
        const dur = currentWalkSpeed * ((gBB.left+grinchWidth-boardLeft)/(boardWidth));
        anim = gsap.to(grinch, {x: 0, duration: dur});
        animLeg = gsap.to(grinchLegs, {x: 0, duration: dur});
        animBag = gsap.to(grinchBag, {x: 0, duration: dur});
        shouldGoLeft = false;
    }
    else if (shouldGoRight) {
        if(anim){ 
            anim.kill(); 
            animLeg.kill(); 
            animBag.kill();
        }
        const dur = currentWalkSpeed * (1 - ((gBB.left-boardLeft)/(boardWidth)));
        anim = gsap.to(grinch, {x: boardWidth - grinchWidth, duration: dur});
        animLeg = gsap.to(grinchLegs, {x: boardWidth - grinchWidth, duration: dur});
        animBag = gsap.to(grinchBag, {x: boardWidth - grinchWidth, duration: dur});
        shouldGoRight = false;
    }
    if(gameReady){
        items.forEach((p) => {
            const cTop = parseFloat(window.getComputedStyle(p.htmlItem, null).getPropertyValue('top').replace('px',''));
            p.htmlItem.style.top = `${cTop + p.fallSpeed}px`;
            if(areColliding(p.htmlItem.getBoundingClientRect(), gBB)) {
                if(p.htmlItem.classList.contains('tree')) {
                    handleGameOver();
                }
                else if(p.htmlItem.classList.contains('buff-double')) {
                    doublepoints.play();
                    currentPointValue = 2;
                    currentPointBuffDuration = 0;
                    document.querySelector('#point-buff').style.opacity = 1;
                }
                else if(p.htmlItem.classList.contains('buff-fast')) {
                    currentWalkBuffDuration = 0;
                    currentWalkSpeed = walkSpeeds.fast;
                    speedup.play();
                    currentWalkSound = walkfast;
                    walk.pause();
                    walkslow.pause();
                    currentWalkSound.currentTime = 0;
                    currentWalkSound.play(); 
                    document.querySelector('#walk-buff').style.opacity = 1;
                    document.querySelector('#walk-buff-type').innerHTML = 'Speed Up!';
                }
                else if(p.htmlItem.classList.contains('buff-slow')) {
                    currentWalkBuffDuration = 0;
                    currentWalkSpeed = walkSpeeds.slow;
                    speeddown.play();
                    walk.pause();
                    walkfast.pause();
                    currentWalkSound = walkslow;
                    currentWalkSound.currentTime = 0;
                    currentWalkSound.play(); 
                    document.querySelector('#walk-buff').style.opacity = 1;
                    document.querySelector('#walk-buff-type').innerHTML = 'Slow Down!';
                }
                else {
                    updateScore();
                    steal.currentTime = 0;
                    steal.play();
                }
                removeItem(p);
            }
            else if(cTop + p.fallSpeed > boardBottom) {
                removeItem(p);
            }
            if(currentPointValue != 1) {
                currentPointBuffDuration++;
                document.querySelector('#point-buff-duration').style.width = `${64 * (1-(currentPointBuffDuration/pointBuffDuration))}px`;
                if(currentPointBuffDuration >= pointBuffDuration) {
                    document.querySelector('#point-buff').style.opacity = 0;
                    currentPointValue = 1;
                }
            }
            if(currentWalkSound != walk) {
                currentWalkBuffDuration++;
                document.querySelector('#walk-buff-duration').style.width = `${64 * (1-(currentWalkBuffDuration/walkBuffDuration))}px`;
                if(currentWalkBuffDuration >= walkBuffDuration){
                    document.querySelector('#walk-buff').style.opacity = 0;
                    currentWalkSpeed = walkSpeeds.reg;
                    walkfast.pause();
                    walkslow.pause();
                    currentWalkSound = walk;
                    if(rightPressed || leftPressed){
                        currentWalkSound.currentTime = 0;
                        currentWalkSound.play(); 
                    }
                }
            }
        });
        if(currentItemDropWait == maxItemDropWait){
            if(isClassic) { handleClassicDrop(); }
            else { handleShouldDropItem(); }
            currentItemDropWait = 0;
            maxItemDropWait = random(itemDropWait.min,itemDropWait.max)
        }
        else {
            currentItemDropWait++;
        }
        if(!isClassic) {
            if(currentTreeDropWait == maxTreeDropWait){
                handleShouldDropTree();
                currentTreeDropWait = 0;
                maxTreeDropWait = random(treeDropWait.min,treeDropWait.max)
            }
            else {
                currentTreeDropWait++;
            }
        }
    }
    window.requestAnimationFrame(grinchTick);
};

const walkGrinch = () => {
    walk.pause();
    walkfast.pause();
    walkslow.pause();
    currentWalkSound.currentTime = 0;
    currentWalkSound.play();
    walkInterval = setInterval(()=>{
        var lastWalkStep = walkStep;
        if(walkStep >= maxWalkSteps) { walkStep = 0; }
        else { walkStep++; }
        document.querySelector(`.grinchl${lastWalkStep}`).style.opacity = 0;
        document.querySelector(`.grinchl${walkStep}`).style.opacity = 1;
    }, 18 * currentWalkSpeed);
};

const stopGrinchWalk = () => {
    currentWalkSound.pause();
    clearInterval(walkInterval);
    setTimeout(() => {
        for(var i = 0; i <= maxWalkSteps; i++) {
            document.querySelector(`.grinchl${i}`).style.opacity = (i == 0 ? 1 : 0);
        }
    }, 40);
}