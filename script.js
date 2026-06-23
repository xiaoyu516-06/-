// ==================== 1. 核心状态隔离器与全局常量 ====================
let pageStates = {};
let pagesElements = [];
let currentPageIndex = -1; 
let isAnimating = false;

const monthOptions = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

document.addEventListener('DOMContentLoaded', () => {
    initOrganicBook();
    setupFlipEvents();
});

// ==================== 2. 初始化单页日记本 & 3D 节点双面物理工厂 ====================
function initOrganicBook() {
    const canvas = document.getElementById('pages-canvas');
    canvas.innerHTML = "";
    pagesElements = [];
    
    const coverNode = createPageNode(0, true);
    coverNode.style.zIndex = 100;
    canvas.appendChild(coverNode);
    pagesElements.push(coverNode);

    appendNewPage(1);
    appendNewPage(2);
    
    updateTopHeaderUI();
}

function appendNewPage(index) {
    const canvas = document.getElementById('pages-canvas');
    const today = new Date();
    today.setDate(today.getDate() + (index - 1));
    
    pageStates[index] = {
        currentMood: '',
        diaryText: '',
        imageUrl: '',
        year: today.getFullYear(),
        month: monthOptions[today.getMonth()],
        day: today.getDate()
    };
    
    const paperNode = createPageNode(index, false);
    paperNode.style.zIndex = 100 - index;
    canvas.appendChild(paperNode);
    pagesElements.push(paperNode);
}

function createPageNode(index, isCover) {
    const div = document.createElement('div');
    div.className = `page-item ${isCover ? 'is-cover' : 'is-paper'}`;
    div.setAttribute('data-page-index', index);
    
    if (isCover) {
        // ========== 图4 封面插画 ==========
        div.innerHTML = `
            <div class="face face-front" style="padding:0; background:#f5f0e8; overflow:hidden;">
                <div class="cover-page-wrap">
                    <!-- 左上角四角星 -->
                    <div class="cover-deco-top">✦</div>
                    <!-- 右上角爱心气泡 -->
                    <div class="cover-speech-bubble">🖤</div>

                    <!-- 标题区 -->
                    <div class="cover-title-block">
                        <span class="cover-big-title">Dreams</span>
                        <span class="cover-subtitle-tag">AI Emotion Diary</span>
                        <p class="cover-tagline">Write your feelings,<br>meet your emotion friend.</p>
                    </div>

                    <!-- 插画主图 -->
                    <div class="cover-art-stage">
                        <img class="cover-img-bg" src="cover.png" alt="Dreams Cover Art" 
                             onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'">
                        <!-- fallback SVG door scene when image not found -->
                        <div style="display:none; width:100%; height:100%; align-items:flex-end; justify-content:center; padding-bottom:8px;">
                            <svg viewBox="0 0 280 200" xmlns="http://www.w3.org/2000/svg" width="100%">
                                <!-- floor -->
                                <ellipse cx="140" cy="195" rx="110" ry="8" fill="#e8ddd0" opacity="0.5"/>
                                <!-- door arch -->
                                <rect x="95" y="80" width="90" height="115" rx="45" ry="0" fill="#b8a9e0"/>
                                <rect x="95" y="120" width="90" height="75" fill="#b8a9e0"/>
                                <ellipse cx="140" cy="120" rx="45" ry="45" fill="#b8a9e0"/>
                                <!-- door frame -->
                                <rect x="91" y="79" width="98" height="117" rx="46" ry="0" fill="none" stroke="#9585c8" stroke-width="3"/>
                                <!-- door knob -->
                                <circle cx="155" cy="158" r="5" fill="#333"/>
                                <!-- sticky note -->
                                <rect x="115" y="128" width="50" height="46" fill="#fff8e7" stroke="#e8d5a0" stroke-width="1.5" rx="2"/>
                                <text x="140" y="147" text-anchor="middle" font-size="7" fill="#555" font-family="sans-serif">Today,</text>
                                <text x="140" y="158" text-anchor="middle" font-size="7" fill="#555" font-family="sans-serif">who will</text>
                                <text x="140" y="169" text-anchor="middle" font-size="7" fill="#555" font-family="sans-serif">appear? ✦</text>
                                <!-- tape -->
                                <rect x="131" y="124" width="18" height="7" fill="#f0c97a" rx="1" opacity="0.85"/>
                                <!-- left creature (mushroom blob) -->
                                <ellipse cx="62" cy="172" rx="22" ry="12" fill="#f0b8b0"/>
                                <rect x="48" y="158" width="10" height="18" fill="#ddd" rx="3"/>
                                <rect x="66" y="162" width="10" height="14" fill="#ddd" rx="3"/>
                                <ellipse cx="62" cy="158" rx="28" ry="18" fill="#b5cfe8"/>
                                <circle cx="56" cy="156" r="2.5" fill="#fff"/>
                                <circle cx="68" cy="156" r="2.5" fill="#fff"/>
                                <!-- right creature -->
                                <ellipse cx="218" cy="160" rx="20" ry="22" fill="#e8a87c"/>
                                <polygon points="210,138 228,138 222,120" fill="#e8a87c"/>
                                <polygon points="215,143 225,143 220,132" fill="#cc8050"/>
                                <circle cx="212" cy="152" r="2" fill="#333"/>
                                <circle cx="223" cy="148" r="2" fill="#333"/>
                                <!-- bottom right creature -->
                                <ellipse cx="215" cy="185" rx="15" ry="10" fill="#c8b89e"/>
                                <circle cx="210" cy="178" r="8" fill="#b8a88e"/>
                                <circle cx="209" cy="177" r="1.5" fill="#fff"/>
                                <circle cx="213" cy="177" r="1.5" fill="#fff"/>
                                <!-- sparkle elements -->
                                <text x="30" y="100" font-size="10" fill="#f5c842" opacity="0.7">✦</text>
                                <text x="248" y="90" font-size="8" fill="#c4b5f4" opacity="0.8">✧</text>
                                <text x="75" y="75" font-size="6" fill="#555" opacity="0.5">—</text>
                                <text x="85" y="68" font-size="9" fill="#333" opacity="0.6">|</text>
                                <text x="250" y="135" font-size="8" fill="#333" opacity="0.5">↙</text>
                            </svg>
                        </div>
                    </div>

                    <!-- 底部三栏功能说明 -->
                    <div class="cover-footer-row">
                        <div class="cover-footer-item">
                            <span class="cover-footer-icon">✏️</span>
                            <span class="cover-footer-label">Write<br>your feelings</span>
                            <svg class="cover-wave-line" viewBox="0 0 60 5"><path d="M0,2.5 Q15,0 30,2.5 Q45,5 60,2.5" stroke="#c4b5f4" stroke-width="1.5" fill="none"/></svg>
                        </div>
                        <div class="cover-footer-item">
                            <span class="cover-footer-icon">💬</span>
                            <span class="cover-footer-label">AI generates<br>your friend</span>
                            <svg class="cover-wave-line" viewBox="0 0 60 5"><path d="M0,2.5 Q15,0 30,2.5 Q45,5 60,2.5" stroke="#f5c842" stroke-width="1.5" fill="none"/></svg>
                        </div>
                        <div class="cover-footer-item">
                            <span class="cover-footer-icon">🤍</span>
                            <span class="cover-footer-label">Collect<br>your story</span>
                            <svg class="cover-wave-line" viewBox="0 0 60 5"><path d="M0,2.5 Q15,0 30,2.5 Q45,5 60,2.5" stroke="#f0b8b0" stroke-width="1.5" fill="none"/></svg>
                        </div>
                    </div>
                    <p class="cover-tap-hint">tap right edge to open ›</p>
                </div>
            </div>
            <div class="face face-back blank-back"></div>
        `;
    } else {
        const state = pageStates[index];
        let monthHtml = monthOptions.map(m => `<option value="${m}" ${m === state.month ? 'selected' : ''}>${m}</option>`).join('');

        div.innerHTML = `
            <div class="face face-front diary-page-deco">
                <span class="deco-sparkle" style="top:-2px; left:-2px;">✦</span>
                <div class="deco-heart-bubble" style="top:-4px; right:-2px;">🖤</div>

                <!-- 09: 顶部额外装饰（可选，没有也不影响显示） -->
                <img class="page-decor decor-header" src="assets/09-decor-header.png" alt="" onerror="this.style.display='none'">
                <!-- 10: STEP1 区域装饰（左右小怪物 / 斜线 / 逗号，可选） -->
                <img class="page-decor decor-step1" src="assets/10-decor-step1.png" alt="" onerror="this.style.display='none'">
                <!-- 11: STEP2 区域装饰（输入框卷线 / 按钮小星星，可选） -->
                <img class="page-decor decor-step2" src="assets/11-decor-step2.png" alt="" onerror="this.style.display='none'">
                <!-- 12: 相机区域装饰（卷线 / 闪电线，可选） -->
                <img class="page-decor decor-camera" src="assets/12-decor-camera.png" alt="" onerror="this.style.display='none'">

                <div class="date-select-row">
                    <!-- 01: 年份色块底图 -->
                    <div class="date-pill-wrap pill-year">
                        <img class="art-bg" src="assets/01-date-year.png" alt="" onerror="this.style.display='none'">
                        <input type="number" class="date-input-field" id="p${index}-year-input" value="${state.year}" min="1900" max="2100" placeholder="年" oninput="handleDateInputChange(${index})">
                    </div>
                    <!-- 02: 月份色块底图 -->
                    <div class="date-pill-wrap pill-month drop-box">
                        <img class="art-bg" src="assets/02-date-month.png" alt="" onerror="this.style.display='none'">
                        <select id="p${index}-month-select" onchange="handleDateInputChange(${index})">${monthHtml}</select>
                        <span class="drop-arrow">▾</span>
                    </div>
                    <!-- 03: 日期色块底图 -->
                    <div class="date-pill-wrap pill-day">
                        <img class="art-bg" src="assets/03-date-day.png" alt="" onerror="this.style.display='none'">
                        <input type="number" class="date-input-field" id="p${index}-day-input" value="${state.day}" min="1" max="31" placeholder="日" oninput="handleDateInputChange(${index})">
                    </div>
                </div>
                
                <div class="section-title">STEP 1: 挑选心情大类</div>
                <div class="cate-row">
                    <!-- 04: "积极"卡片底图 -->
                    <button class="cate-toggle" id="p${index}-pos-btn" onclick="toggleLocalCategory(${index}, 'positive')">
                        <img class="art-bg" src="assets/04-cate-positive.png" alt="" onerror="this.style.display='none'">
                        <span class="cate-label">✨ 积极</span>
                    </button>
                    <!-- 05: "消极"卡片底图 -->
                    <button class="cate-toggle" id="p${index}-neg-btn" onclick="toggleLocalCategory(${index}, 'negative')">
                        <img class="art-bg" src="assets/05-cate-negative.png" alt="" onerror="this.style.display='none'">
                        <span class="cate-label">🌊 消极</span>
                    </button>
                </div>

                <div id="p${index}-panel-positive" style="display:none; margin-bottom:12px;">
                    <div class="mood-matrix">
                        <div class="mood-unit" id="p${index}-mood-pingjing" onclick="selectLocalMood(${index}, 'pingjing')">平静</div>
                        <div class="mood-unit" id="p${index}-mood-kaixin" onclick="selectLocalMood(${index}, 'kaixin')">开心</div>
                        <div class="mood-unit" id="p${index}-mood-qidai" onclick="selectLocalMood(${index}, 'qidai')">期待</div>
                        <div class="mood-unit" id="p${index}-mood-ziyou" onclick="selectLocalMood(${index}, 'ziyou')">自由</div>
                        <div class="mood-unit" id="p${index}-mood-zhuanzhu" onclick="selectLocalMood(${index}, 'zhuanzhu')">专注</div>
                        <div class="mood-unit" id="p${index}-mood-manzu" onclick="selectLocalMood(${index}, 'manzu')">满足</div>
                    </div>
                </div>

                <div id="p${index}-panel-negative" style="display:none; margin-bottom:12px;">
                    <div class="mood-matrix">
                        <div class="mood-unit" id="p${index}-mood-jiaolv" onclick="selectLocalMood(${index}, 'jiaolv')">焦虑</div>
                        <div class="mood-unit" id="p${index}-mood-fanzao" onclick="selectLocalMood(${index}, 'fanzao')">烦躁</div>
                        <div class="mood-unit" id="p${index}-mood-shengqi" onclick="selectLocalMood(${index}, 'shengqi')">生气</div>
                        <div class="mood-unit" id="p${index}-mood-pibei" onclick="selectLocalMood(${index}, 'pibei')">疲惫</div>
                        <div class="mood-unit" id="p${index}-mood-nanguo" onclick="selectLocalMood(${index}, 'nanguo')">难过</div>
                        <div class="mood-unit" id="p${index}-mood-gudu" onclick="selectLocalMood(${index}, 'gudu')">孤独</div>
                    </div>
                </div>

                <div class="section-title">STEP 2: 留下一句内心独白</div>
                <!-- 06: 输入框底图 -->
                <div class="diary-input-wrap">
                    <img class="art-bg" src="assets/06-textarea.png" alt="" onerror="this.style.display='none'">
                    <textarea class="diary-input" id="p${index}-diary-input" placeholder="写下今天的一句话..." oninput="syncLocalText(${index})"></textarea>
                </div>
                
                <!-- 07: 生成按钮底图 -->
                <button class="trigger-btn" id="p${index}-trigger-btn" onclick="executeLocalGeneration(${index})">
                    <img class="art-bg" src="assets/07-trigger-btn.png" alt="" onerror="this.style.display='none'">
                    <span class="trigger-label">凝聚今日心灵画布</span>
                </button>
                
                <div class="spin-loader" id="p${index}-spin-loader">⏳ 正在显影中... loading...</div>

                <div class="instax-core-stage">
                    <div class="instax-card" id="p${index}-photo-card">
                        <div class="canvas-frame" id="p${index}-image-box">
                            <span>未显影</span>
                        </div>
                    </div>
                    <!-- 08: 相机整体插画底图 -->
                    <div class="instax-body" id="p${index}-camera-body">
                        <img class="camera-art-img" src="assets/08-camera.png" alt="" onerror="this.style.display='none'">
                        <div class="lens-ring">
                            <div class="lens-center"></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="face face-back blank-back"></div>

        `;
    }
    return div;
}

// ==================== 3. 实时自由输入日期监听及星期智能推算 ====================
window.handleDateInputChange = function(pageIdx) {
    const yInput = document.getElementById(`p${pageIdx}-year-input`);
    const mSelect = document.getElementById(`p${pageIdx}-month-select`);
    const dInput = document.getElementById(`p${pageIdx}-day-input`);
    
    let yVal = parseInt(yInput.value) || new Date().getFullYear();
    let mStr = mSelect.value;
    let dVal = parseInt(dInput.value) || 1;

    if (dVal < 1) dVal = 1;
    if (dVal > 31) dVal = 31;

    pageStates[pageIdx].year = yVal;
    pageStates[pageIdx].month = mStr;
    pageStates[pageIdx].day = dVal;
    
    updateTopHeaderUI();
};

window.syncLocalText = function(pageIdx) {
    pageStates[pageIdx].diaryText = document.getElementById(`p${pageIdx}-diary-input`).value.trim();
};

// ==================== 4. 情绪切换控制 ====================
window.toggleLocalCategory = function(pageIdx, category) {
    const p = pageStates[pageIdx];
    document.getElementById(`p${pageIdx}-panel-positive`).style.display = 'none';
    document.getElementById(`p${pageIdx}-panel-negative`).style.display = 'none';
    document.getElementById(`p${pageIdx}-pos-btn`).className = 'cate-toggle';
    document.getElementById(`p${pageIdx}-neg-btn`).className = 'cate-toggle';

    if (category === 'positive') {
        document.getElementById(`p${pageIdx}-panel-positive`).style.display = 'block';
        document.getElementById(`p${pageIdx}-pos-btn`).className = 'cate-toggle active-pos';
    } else {
        document.getElementById(`p${pageIdx}-panel-negative`).style.display = 'block';
        document.getElementById(`p${pageIdx}-neg-btn`).className = 'cate-toggle active-neg';
    }
    p.currentMood = '';
    document.querySelectorAll(`[id^="p${pageIdx}-mood-"]`).forEach(el => el.classList.remove('selected'));
    resetLocalCamera(pageIdx);
};

window.selectLocalMood = function(pageIdx, moodType) {
    const p = pageStates[pageIdx];
    p.currentMood = moodType;
    document.querySelectorAll(`[id^="p${pageIdx}-mood-"]`).forEach(el => el.classList.remove('selected'));
    document.getElementById(`p${pageIdx}-mood-${moodType}`).classList.add('selected');
    resetLocalCamera(pageIdx);
};

function resetLocalCamera(pageIdx) {
    document.getElementById(`p${pageIdx}-camera-body`).classList.remove('vanished');
    document.getElementById(`p${pageIdx}-photo-card`).classList.remove('eject', 'centered');
}

// ==================== 5. 核心图像生成与出片 ====================
window.executeLocalGeneration = async function(pageIdx) {
    const state = pageStates[pageIdx];
    const diaryVal = state.diaryText;
    const currentMood = state.currentMood;

    if (!currentMood) { alert("请先选择一个具体的情绪刻度。"); return; }
    if (!diaryVal) { alert("请写下该页日记的内心独白。"); return; }

    const genBtn = document.getElementById(`p${pageIdx}-trigger-btn`);
    const loader = document.getElementById(`p${pageIdx}-spin-loader`);
    const photoCard = document.getElementById(`p${pageIdx}-photo-card`);
    const cameraBody = document.getElementById(`p${pageIdx}-camera-body`);
    const imageBox = document.getElementById(`p${pageIdx}-image-box`);

    genBtn.disabled = true;
    loader.style.display = 'flex';
    imageBox.innerHTML = `<span>绘图中...</span>`;
    
    cameraBody.classList.remove('vanished');
    photoCard.classList.remove('eject', 'centered');

    const BASE_ART_STYLE = "A therapeutic emotional illustration, naive art style, cute whimsical flat design, aesthetic line-art. Isolated on a solid uniform light warm cream paper background (#FFFDF3). Fine hand-drawn ink outlines, delicate color pencil shading and subtle crayon textures. Highly organized decorative composition. Completely blank background borders. STRICTLY NO TEXT, NO WORDS, NO LETTERS, PURE VISUAL ARTWORK.";
    const CORE_CHARACTER = "The central figure is a featureless, hairless, pure white minimal abstract person silhouette with a peaceful serene sleeping closed-eyes expression. The character's body has organic flowing details matching the mood, rendered with perfect clean vector-like line precision.";

    let moodMetaphor = "";

    if (currentMood === 'pingjing') {
        moodMetaphor = "The character is sitting in a peaceful floating crossed-leg lotus pose. Inside the translucent white body, there are calm blue water ripples and tiny golden glowing dots. Surrounding the figure are abundant mystical sacred geometry elements, fine circular dotted halos, elegant cosmic star constellations connected by ultra-thin lines, floating organic leaf fragments, and a prominent bright yellow minimalist crescent moon in the upper sky.";
    } else if (currentMood === 'kaixin') {
        moodMetaphor = "The character is standing or leaping with arms wide open in pure ecstasy. A giant bright yellow smiling stylized sun emblem radiates behind its head. Bursting from the ground and filling the lower canvas are dense, whimsical hand-drawn wild flowers, floating clover leaves, playful geometric sparkles, tiny abstract butterflies, and swirling ribbons of soft pastel colors that wind beautifully around the body.";
    } else if (currentMood === 'qidai') {
        moodMetaphor = "The character is standing on tip-toes, body leaning forward gracefully, looking towards the top right corner. A powerful beam of bright golden starburst energy emits from its chest core, connecting to a spectacular, intricately detailed four-pointed compass star constellation. The surrounding space is filled with dense arrays of minuscule celestial line-art coordinates, micro-dots, and floating dust layers.";
    } else if (currentMood === 'jiaolv') {
        moodMetaphor = "The character is curled up in a tight, defensive embryonic position. A chaotic yet beautifully composed vortex of overlapping royal blue fine threads, dense crisscrossing geometric grids, and frantic scribbled crayon waves tightly cage the character. The body itself contains tangled red thread graphics, surrounded by sharp radiating micro-vibrations and broken concentric circles.";
    } else if (currentMood === 'fanzao') {
        moodMetaphor = "The character has sharp angled, dynamic limbs, expressing restlessness. Exploding outward from the figure's core are dense, sharp, prickly thorn patterns, zigzagging thunder lines, and geometric starburst impact graphics. The background space is richly populated with fragmented shards of deep indigo and vivid terracotta blocks, creating a highly detailed texture of agitation.";
    } else if (currentMood === 'pibei') {
        moodMetaphor = "The character is lying completely flat or curled up comfortably inside a giant, cradling green monstera leaf floating in mid-air. The figure's body is partially filled with deep midnight blue starry nebula. The surrounding atmosphere is richly adorned with sleepy hanging botanical vines, falling single leaf patterns, rows of calming horizontal wind lines, and a soft, warm yellow crescent moon emitting cozy light rays.";
    } else if (currentMood === 'nanguo') {
        moodMetaphor = "The character is sitting alone with its head buried in its knees. A cluster of stylized hand-drawn storm clouds hovers directly above, releasing dense, vertical parallel rain lines that transform into floating floral petals as they hit the ground. The character's translucent lower body melts fluidly into an abstract pool of beautiful indigo water filled with tiny glowing tear-like pearls.";
    } else if (currentMood === 'gudu') {
        moodMetaphor = "The tiny character is sitting solitary on a minuscule floating abstract spherical planet-oid located at the exact center. The rest of the canvas is an immensely detailed map of ancient cosmic constellations, stellar pathways, and giant quiet geometric rings. A single, ultra-fine golden line stretches from the character's heart to a solitary bright star at the very edge of the frame.";
    } else if (currentMood === 'ziyou') {
        moodMetaphor = "The character is weightlessly soaring or diving diagonally across the canvas in total liberation. The entire space is brimming with rich, elegant wind patterns drawn in sweeping curved vectors, accompanied by multiple tiny minimalist flying bird silhouettes, floating geometric kites, and a scatter of joyous bright yellow flower petals drifting through the air.";
    } else if (currentMood === 'songchi') {
        moodMetaphor = "The character is reclining loosely in a relaxed half-lying pose, limbs softly draped over a giant cushioned cloud-like form. The body has gentle loose wavy lines instead of sharp edges, surrounded by slow drifting circular ripples, a few floating dandelion seeds, and soft horizontal hammock-like sash ribbons swaying lazily in the breeze.";
    } else if (currentMood === 'manzu') {
        moodMetaphor = "The character sits cross-legged with both hands resting gently over its chest, head tilted slightly down in quiet contentment. A warm golden glow radiates outward in soft concentric rings from the heart area, surrounded by a neat circular arrangement of small steaming teacups, round fruits, and softly rounded plump cushion shapes filling the lower canvas.";
    } else if (currentMood === 'zhuanzhu') {
        moodMetaphor = "The character sits upright with a perfectly still, centered posture, one single fine thread of bright light extending straight from its forehead into a small glowing orb suspended in front. The surrounding space is minimal and orderly, with faint geometric grid lines, a few precisely placed dots, and all background clutter fading toward the edges of the frame.";
    } else {
        moodMetaphor = "A beautiful hand-drawn emotional illustration detailing the inner state, containing minimal lines and elegant soft crayon color tones matching the mental expression.";
    }

    const hiddenDiaryConcept = `The overall artwork acts as a profound visual metaphor representing the inner monologue: "${diaryVal}". Translate the essence of this mood into the abstract surrounding environmental decorations, patterns, and symbolic objects to enrich the canvas details naturally.`;
    const finalPrompt = `${BASE_ART_STYLE} ${CORE_CHARACTER} ${moodMetaphor} ${hiddenDiaryConcept}`;

    try {
        const response = await fetch('https://manga-diary.onrender.com/generate-grid-art', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: finalPrompt })
        });
        const data = await response.json();

        if (data.image_url) {
            state.imageUrl = data.image_url;
            imageBox.innerHTML = `<img src="${data.image_url}">`;
            setTimeout(() => { photoCard.classList.add('eject'); }, 100);
            setTimeout(() => { cameraBody.classList.add('vanished'); }, 1900);
            setTimeout(() => { photoCard.classList.add('centered'); }, 2300);
        } else {
            imageBox.innerHTML = `<span style="color:#e57373;">生成失败</span>`;
        }
    } catch (err) {
        imageBox.innerHTML = `<span style="color:#e57373;">网络故障</span>`;
        console.error(err);
    } finally {
        genBtn.disabled = false;
        loader.style.display = 'none';
    }
};

// ==================== 6. 3D 物理翻页机械传动核心 ====================
function setupFlipEvents() {
    const container = document.getElementById('book-container');
    const titleText = document.getElementById('title-text');

    document.getElementById('click-right').addEventListener('click', () => {
        if (isAnimating) return;

        if (currentPageIndex >= pagesElements.length - 2) {
            appendNewPage(pagesElements.length);
        }

        isAnimating = true;
        currentPageIndex++;
        
        const targetPage = pagesElements[currentPageIndex];
        targetPage.style.zIndex = 200 + currentPageIndex;
        targetPage.classList.remove('animate-flip-right');
        targetPage.classList.add('animate-flip-left');

        if (currentPageIndex === 0) {
            container.classList.add('is-open');
            titleText.style.opacity = '0';
            setTimeout(() => { titleText.textContent = "Browse your dreams"; titleText.style.opacity = '1'; }, 400);
        }

        updateTopHeaderUI();
        setTimeout(() => { isAnimating = false; }, 800);
    });

    document.getElementById('click-left').addEventListener('click', () => {
        if (isAnimating || currentPageIndex < 0) return;

        isAnimating = true;
        const targetPage = pagesElements[currentPageIndex];
        targetPage.style.zIndex = 300;
        targetPage.classList.remove('animate-flip-left');
        targetPage.classList.add('animate-flip-right');

        if (currentPageIndex === 0) {
            container.classList.remove('is-open');
            titleText.style.opacity = '0';
            setTimeout(() => { titleText.textContent = "Here, your dreams come to life"; titleText.style.opacity = '1'; }, 400);
        }

        currentPageIndex--;
        updateTopHeaderUI();

        setTimeout(() => {
            targetPage.style.zIndex = 100 - (currentPageIndex + 1);
            isAnimating = false;
        }, 800);
    });
}

function updateTopHeaderUI() {
    const topDateDisplay = document.getElementById('top-date-display');
    const pageNumText = document.getElementById('page-number');

    if (currentPageIndex === -1) {
        topDateDisplay.textContent = "Closed";
        pageNumText.textContent = "Closed";
    } else if (currentPageIndex === 0) {
        topDateDisplay.textContent = "Cover";
        pageNumText.textContent = "Cover Opened";
    } else {
        const state = pageStates[currentPageIndex];
        const tempDate = new Date(state.year, monthOptions.indexOf(state.month), state.day);
        
        let weekdayStr = "Unknown";
        if (!isNaN(tempDate.getTime())) {
            weekdayStr = tempDate.toLocaleDateString('en-US', { weekday: 'long' });
        }
        
        topDateDisplay.textContent = `${weekdayStr}, ${state.month} ${state.day}, ${state.year}`;
        pageNumText.textContent = `Page ${currentPageIndex}`;
    }
}
