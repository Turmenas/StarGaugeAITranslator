const poemStr = "琴清流楚激弦商秦曲發聲悲摧藏音和詠思惟空堂心憂增慕懷慘傷仁芳廊東步階西遊王姿淑窈窕伯邵南周風興自后妃荒經離所懷歎嗟智蘭休桃林陰翳桑懷歸思廣河女衛鄭楚樊厲節中闈淫遐曠路傷中情懷凋翔飛燕巢雙鳩土迤逶路遐志詠歌長嘆不能奮飛妄清幃房君無家德茂流泉清水激揚眷頎其人碩興齊商雙發歌我袞衣想華飾容朗鏡明聖熙長君思悲好仇舊蕤葳桀翠榮曜流華觀冶容為誰感英曜珠光紛葩虞陽愁嘆發容摧傷鄉悲情我感傷情徵宮羽同聲相追所多思感誰為榮唐春方殊離仁君榮身苦惟艱生患多殷憂纏情將如何欽蒼穹誓終篤志貞牆禽心濱均深身加懷憂是嬰藻文繁虎龍寧自感思岑形熒城榮明庭妙面伯改漢物日我兼思何漫漫榮曜華雕旌孜孜傷情幽未猶傾苟難闈顯殊在者之品潤乎愁苦艱是丁麗壯觀飾容側君在時岩在炎在不受亂華意誠惑步育浸集悴我生何冤充顏曜繡衣夢想勞形峻慎盛戒義消作重感故暱飄施愆殃少章時桑詩端無終始詩仁顏貞寒嵯深興後姬源人榮故遺親飄生思愆精徽盛醫風比平始璇情賢喪物歲峨慮漸孽班禍讒章新舊聞離天罪辜神恨昭盛興作蘇心璣明別改知識深微至嬖女因奸臣霜廢遠微地積何遐微業孟鹿麗氏詩圖顯行華終凋淵察大趙婕所佞賢水故離隔德怨因幽元傾宣鳴辭理興義怨士容始松重遠伐氏好恃兇惟齊君殊喬貴其備曠悼思傷懷日往感年衰念是舊愆涯禍用飛辭恣害聖傑子我木平根當遠嘆水感悲思憂遠勞情誰為獨居經在昭燕輦極我配志惟同誰均難苦離戚戚情哀慕歲殊嘆時賤女懷歡網防青實漢驕忠英清新衾陰勻尋辛鳳知我者誰世異浮寄傾鄙賤何如羅萌青生成盈貞皇純貞志一專所當麟沙流頹逝異浮沉華英翳曜潛陽林西昭景薄榆桑倫望微精感通明神龍馳若然倏逝惟時年殊白日西移光滋愚讒漫頑凶匹誰雲浮寄身輕飛昭虧不盈無倏必盛有衰無日不陂流蒙謙退休孝慈離思輝光飭桀殊文德離忠體一達心意志殊憤激何施電疑危遠家和雍飄想群離散妾孤遺懷儀容仰俯榮華麗飾身將無誰為逝容節敦貞淑思浮懷悲哀聲殊乖分聖赀何情憂感惟哀志節上通神祇推持所貞記自恭江所春傷應翔雁歸皇辭成者作體下遺葑菲採者無差生從是敬孝為基湘親剛柔有女為賤人房幽處己憫微身長路悲曠感生民梁山殊塞隔河津";

const colorMap = "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRKKKKKKRBBBBBBBBBBBBBRKKKKKKRRKKKKKKRBBBBBBBBBBBBBRKKKKKKRRKKKKKKRBBBBBBBBBBBBBRKKKKKKRRKKKKKKRBBBBBBBBBBBBBRKKKKKKRRKKKKKKRBBBBBBBBBBBBBRKKKKKKRRKKKKKKRBBBBBBBBBBBBBRKKKKKKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRBBBBBBRYYYYPPPPPYYYYRBBBBBBRRBBBBBBRYYYYPPPPPYYYYRBBBBBBRRBBBBBBRYYYYPPPPPYYYYRBBBBBBRRBBBBBBRYYYYPPPPPYYYYRBBBBBBRRBBBBBBRPPPPYYYYYPPPPRBBBBBBRRBBBBBBRPPPPYGGGYPPPPRBBBBBBRRBBBBBBRPPPPYGRGYPPPPRBBBBBBRRBBBBBBRPPPPYGGGYPPPPRBBBBBBRRBBBBBBRPPPPYYYYYPPPPRBBBBBBRRBBBBBBRYYYYPPPPPYYYYRBBBBBBRRBBBBBBRYYYYPPPPPYYYYRBBBBBBRRBBBBBBRYYYYPPPPPYYYYRBBBBBBRRBBBBBBRYYYYPPPPPYYYYRBBBBBBRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRKKKKKKRBBBBBBBBBBBBBRKKKKKKRRKKKKKKRBBBBBBBBBBBBBRKKKKKKRRKKKKKKRBBBBBBBBBBBBBRKKKKKKRRKKKKKKRBBBBBBBBBBBBBRKKKKKKRRKKKKKKRBBBBBBBBBBBBBRKKKKKKRRKKKKKKRBBBBBBBBBBBBBRKKKKKKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR";

const grid = document.getElementById('grid');

// poemLines: all lines in the current translation session
// permanentIndices: cell indices that belong to already-translated sessions (never cleared)
// sessionIndices: cell indices added in the current session (cleared when starting a new session)
let poemLines = [];
let permanentIndices = new Set();
let sessionIndices   = new Set();
let isDragging  = false;
let startIdx    = null;
let currentLine = "";
let currentLineIndices = [];

function init() {
    for (let i = 0; i < 841; i++) {
        const cell = document.createElement('div');
        cell.className = `cell c-${colorMap[i]}`;
        cell.innerText = poemStr[i];
        cell.dataset.idx = i;
        cell.onmousedown = () => { isDragging = true; startIdx = i; clearHighlight(); };
        cell.onmouseenter = () => { if (isDragging) trace(startIdx, i); };
        grid.appendChild(cell);
    }
}

function trace(start, end) {
    clearHighlight();
    const x1 = start % 29, y1 = Math.floor(start / 29);
    const x2 = end   % 29, y2 = Math.floor(end   / 29);
    const dx = x2 - x1,    dy = y2 - y1;

    currentLineIndices = [];
    if (dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy)) {
        const steps = Math.max(Math.abs(dx), Math.abs(dy));
        let text = "";
        for (let i = 0; i <= steps; i++) {
            const idx = Math.round(y1 + i * (dy / steps)) * 29 + Math.round(x1 + i * (dx / steps));
            grid.children[idx].classList.add('highlight');
            currentLineIndices.push(idx);
            text += grid.children[idx].innerText;
        }
        currentLine = text;
    }
}

window.onmouseup = () => {
    if (isDragging && currentLine.length > 1) {
        // If this is the very first line after a translate, start a fresh session
        // (poemLines is reset after translate; sessionIndices is cleared at that point too)
        poemLines.push(currentLine);
        currentLineIndices.forEach(idx => {
            sessionIndices.add(idx);
            grid.children[idx].classList.add('saved');
        });
        renderLines();
    }
    isDragging   = false;
    currentLine  = "";
    currentLineIndices = [];
};

function renderLines() {
    const display = document.getElementById('poem-display');
    if (poemLines.length === 0) {
        display.innerHTML = '<span class="placeholder">尚未選取 · No lines selected</span>';
        return;
    }
    display.innerHTML = poemLines
        .map((line, i) => `<div class="poem-line" data-idx="${i}" title="Click to remove">${line}</div>`)
        .join('');
}

async function sendTranslation() {
    if (poemLines.length === 0) return;

    const block      = document.getElementById('translation-block');
    const outEnglish = document.getElementById('out-english');
    const badge      = document.getElementById('model-badge');

    block.classList.add('translating');
    outEnglish.textContent = '翻譯中…';
    outEnglish.classList.add('placeholder-text');
    badge.textContent = '';

    try {
        const res = await fetch('http://localhost:5000/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lines: poemLines })
        });

        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || `HTTP ${res.status}`);
        }

        const data = await res.json();

        outEnglish.textContent = data.english || '—';
        outEnglish.classList.remove('placeholder-text');
        if (data.model) badge.textContent = `via ${data.model}`;

        // Promote session cells to permanent — they'll survive the next session's clear
        sessionIndices.forEach(idx => permanentIndices.add(idx));
        sessionIndices.clear();

        // Reset current session's lines so the user can start selecting a new poem
        poemLines = [];
        renderLines();

    } catch (e) {
        outEnglish.textContent = `Error: ${e.message}`;
        outEnglish.classList.add('placeholder-text');
    } finally {
        block.classList.remove('translating');
    }
}

function resetAll() {
    poemLines = [];
    permanentIndices.clear();
    sessionIndices.clear();
    currentLine = "";
    currentLineIndices = [];
    renderLines();
    document.querySelectorAll('.cell').forEach(c => c.classList.remove('saved', 'highlight'));
    const outEnglish = document.getElementById('out-english');
    outEnglish.textContent = '—';
    outEnglish.classList.add('placeholder-text');
    document.getElementById('model-badge').textContent = '';
}

// Only clear the temporary drag highlight, never touch saved/permanent cells
function clearHighlight() {
    document.querySelectorAll('.cell.highlight').forEach(c => c.classList.remove('highlight'));
}

init();
