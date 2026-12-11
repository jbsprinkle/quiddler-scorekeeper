// ============================================================================
// quiddler-core.js — Shared Rules, Deck Odds, Word Difficulty & Helpers
// ============================================================================

const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwR5kPGu9Y_CvexfRQcBRyDTE2M2_BHRcpy452MjOqk1-f-aI3YaBKIO-mJq9HWGFhp_Q/exec';
const STEP_STORAGE_KEY = 'quiddler_step_wizard_game_v1';

const LETTER_VALUES = {
    a: 2, b: 8, c: 8, d: 5, e: 2, f: 6, g: 6, h: 7, i: 2, j: 13, k: 8, l: 3, m: 5,
    n: 5, o: 2, p: 6, q: 15, r: 5, s: 3, t: 3, u: 4, v: 11, w: 10, x: 12, y: 4, z: 14,
    qu: 9, cl: 10, in: 7, th: 9, er: 7
};

const QUIDDLER_DECK_SIZE = 118;
const QUIDDLER_DECK_COUNTS = {
    e: 12,
    a: 10,
    i: 8, o: 8,
    l: 6, n: 6, r: 6, s: 6, t: 6, u: 6, y: 6,
    d: 4, g: 4, h: 4, m: 4, p: 4,
    b: 2, c: 2, f: 2, j: 2, k: 2, q: 2, v: 2, w: 2, x: 2, z: 2,
    qu: 2, cl: 2, in: 2, th: 2, er: 2
};

const CARD_ROUNDS = [3, 4, 5, 6, 7, 8, 9, 10].map((cards, id) => ({
    id,
    cards,
    label: `${cards} Cards`
}));

const COMMON_ENGLISH_WORDS = new Set((
    'a about above accept account across act action active activity actor actual add address admit adult advance advice ' +
    'affair affect afford afraid after afternoon again against age agency agent ago agree ahead aid aim air airport alarm ' +
    'album alive all allow almost alone along already also alter although always am among amount ancient and anger angle ' +
    'angry animal ankle announce annual another answer any anybody anyone anything anyway anywhere apart apartment appear ' +
    'apple apply appoint approach area argue arm army around arrange arrest arrive art article artist as ash aside ask ' +
    'asleep assist assume assure at attack attempt attend attention attitude attract aunt author auto available average ' +
    'avoid awake award aware away awful baby back background bad bag bake balance ball ban band bank bar bare barely barn ' +
    'base baseball basic basis basket bath bathe battle be beach bean bear beat beautiful beauty because become bed bedroom ' +
    'bee beef beer before beg begin beginning behave behavior behind being belief believe bell belong below belt bench bend ' +
    'beneath benefit beside besides best bet better between beyond bicycle big bike bill bin bind bird birth birthday bit ' +
    'bite bitter black blade blame blank blanket blind block blood blow blue board boat body boil bomb bone book boot border ' +
    'bore born borrow boss both bother bottle bottom bound bowl box boy brain branch brand brave bread break breakfast breast ' +
    'breath breathe brick bridge brief bright bring broad broke broken brother brown brush bucket budget build building ' +
    'bullet bunch burn burst bury bus bush business busy but butter button buy buyer by cabin cabinet cable cage cake calculate ' +
    'call calm camera camp campaign can cancel cancer candidate candy cap capable capital captain capture car card care career ' +
    'careful carry case cash cast cat catch cause ceiling celebrate cell center central century certain chain chair challenge ' +
    'champion chance change channel chapter character charge charity chart chase cheap check cheek cheer cheese chef chemical ' +
    'chest chicken chief child children chimney chin chip chocolate choice choose church cigarette circle citizen city civil ' +
    'claim class classic classroom clean clear clerk clever client cliff climate climb clock close closed closely closet ' +
    'cloth clothe clothes clothing cloud club coach coal coast coat coffee coin cold collar collect college color column ' +
    'combine come comfort comfortable command comment common communicate community company compare compete complain complete ' +
    'computer concern condition conduct confirm connect consider consist constant construct contact contain content contest ' +
    'continue contract control cook cookie cool copy corn corner correct cost cottage cotton couch could count country ' +
    'county couple courage course court cousin cover cow crack craft crash crazy cream create creature credit crew crime ' +
    'crisis critic crop cross crowd cruel cry culture cup cure curious current curtain curve custom customer cut cute cycle ' +
    'dad daily damage dance danger dangerous dare dark darkness data date daughter dawn day dead deal dear death debate ' +
    'debt decade decide decision declare deep defeat defend defense degree delay deliver demand deny department depend ' +
    'depth describe desert deserve design desire desk detail determine develop device devil diamond did die diet differ ' +
    'difference different difficult difficulty dig dinner direct direction director dirt dirty disagree disappear disaster ' +
    'discover discuss disease dish dismiss display distance distant divide do doctor document dog dollar door double ' +
    'doubt down dozen drag draw drawer dream dress drink drive driver drop drug dry duck due dull during dust duty each ' +
    'eager ear early earn earth ease easily east eastern easy eat edge educate education effect effective effort egg eight ' +
    'either elder elect electric element else email embarrass emerge emotion emphasize employ employee employer empty enable ' +
    'encourage end enemy energy engage engine engineer enjoy enormous enough enter entire entrance entry environment equal ' +
    'equipment escape especially essay essential establish estate estimate even evening event eventually ever every everybody ' +
    'everyone everything everywhere evidence evil exact examine example excellent except exchange excite excitement excuse ' +
    'exercise exist exit expect expensive experience experiment expert explain explode explore express extend extra extreme ' +
    'eye face fact factor factory fail failure fair fairly faith fall false familiar family famous fan fancy far farm ' +
    'farmer fashion fast fat father fault favor favorite fear feature feed feel feeling fellow female fence festival few ' +
    'field fierce fight figure file fill film final finally finance find fine finger finish fire firm first fish fit ' +
    'five fix flag flame flash flat flavor flight float flood floor flour flow flower fly focus fold folk follow food fool ' +
    'foot football for force foreign forest forever forget forgive fork form formal former forward found foundation four ' +
    'frame free freedom freeze fresh friend friendly friendship from front fruit fuel full fully fun function funny fur ' +
    'furniture further future gain game garage garden gas gate gather general generally generate generation gentle gentleman ' +
    'get ghost giant gift girl give glad glass glove go goal god gold golden good goodbye government grab grade gradual ' +
    'grain grand grandfather grandmother grant grass grateful gray great green greet ground group grow growth guard guess ' +
    'guest guide guilty gun guy habit hair half hall hand handle hang happen happily happiness happy harbor hard hardly ' +
    'harm hat hate have he head health healthy hear heart heat heaven heavy height hello help helpful her here hero herself ' +
    'hide high highly hill him himself hip hire his history hit hold hole holiday home honest honey honor hope horse hospital ' +
    'host hot hotel hour house household how however huge human humor hundred hungry hunt hurry hurt husband ice idea ideal ' +
    'identify if ignore ill illness image imagine immediate immediately impact important impossible improve in inch include ' +
    'income increase indeed independent indicate individual industry inform information initial injure injury inner innocent ' +
    'inside insist inspect instead instruct instruction instrument insurance intend interest interesting internal international ' +
    'internet interview into introduce invent invest investigate invite iron is island issue it item its itself jacket jam ' +
    'jar jaw jeans jet job join joint joke journey joy judge judgment juice jump junior just justice keep key kick kid kill ' +
    'kind king kiss kitchen knee knife knock know knowledge lab label labor lack lady lake lamp land landscape language large ' +
    'largely last late later laugh law lawyer lay layer lazy lead leader leaf league lean learn least leather leave lecture ' +
    'left leg legal lemon lend length less lesson let letter level library lie life lift light like likely limit line link ' +
    'lip list listen literature little live load local lock log lonely long look loose lose loss lost lot loud love lovely ' +
    'low luck lucky lunch machine mad magazine mail main mainly maintain major majority make male mall man manage management ' +
    'manager manner many map march mark market marriage marry mass master match material matter may maybe me meal mean meaning ' +
    'measure meat medical medicine meet meeting member memory mention menu mere message metal method middle might mile milk ' +
    'million mind mine mineral minister minor minute mirror miss mistake mix mixture mobile mode model modern mom moment ' +
    'money monitor month mood moon moral more morning most mostly mother motion motor mountain mouse mouth move movement ' +
    'movie much mud multiple murder muscle music musical must my myself mystery nail name narrow nation national native ' +
    'natural naturally nature near nearby nearly neat necessary neck need negative neighbor neighborhood neither nerve nervous ' +
    'net network never new news newspaper next nice night nine no nobody noise none nor normal normally north northern nose ' +
    'not note nothing notice novel now nowhere number nurse nut object observe obtain obvious occasion occur ocean of off ' +
    'offer office officer official often oil ok okay old on once one only onto open operate operation opinion opponent ' +
    'opportunity oppose opposite option or orange order ordinary organize original other otherwise ought our ourselves out ' +
    'outside oven over overall overcome owe own owner pack package page pain painful paint painter pair pale pan panel ' +
    'pants paper parent park part particular particularly partner party pass passage passenger past path patient pattern pause ' +
    'pay payment peace peaceful pen pencil people pepper per percent perfect perfectly perform performance perhaps period ' +
    'permanent permission permit person personal personally persuade pet phone photo photograph physical piano pick picture ' +
    'pie piece pig pile pilot pin pink pipe pitch place plain plan plane planet plant plastic plate platform play player ' +
    'pleasant please pleasure plenty plus pocket poem poet point police policy polite political politics pool poor pop popular ' +
    'population port portion position positive possess possible possibly post pot potato pound pour powder power powerful ' +
    'practical practice praise pray prayer prefer prepare presence present preserve press pressure pretty prevent previous ' +
    'price pride primary prince princess print prior prison prisoner private prize probably problem procedure process produce ' +
    'product production profession professional professor profit program progress project promise promote proof proper properly ' +
    'property protect protection proud prove provide public pull pump punish pupil purchase pure purpose push put quality ' +
    'quarter queen question quick quickly quiet quietly quit quite race radio rail rain raise range rapid rapidly rare ' +
    'rarely rate rather reach react reaction read reader ready real reality realize really reason reasonable recall receive ' +
    'recent recently recognize recommend record recover red reduce refer reflect refuse regard region regular regularly ' +
    'reject relate relation relationship relative relax release relevant relief relieve religion religious rely remain ' +
    'remember remind remote remove rent repair repeat replace reply report represent request require research reserve ' +
    'resident resist resolve resource respect respond response responsibility responsible rest restaurant result retain ' +
    'retire return reveal review reward rice rich ride right ring rise risk river road rock role roll roof room root rope ' +
    'rose rough roughly round route routine row royal rub ruin rule run rush sad safe safety sail salad salary sale salt ' +
    'same sample sand satisfaction satisfy sauce save say scale scare scene schedule school science scientific scientist ' +
    'score screen sea search season seat second secret section secure security see seed seek seem select selection self ' +
    'sell send senior sense sensitive sentence separate series serious seriously serve service session set settle seven ' +
    'several severe sex sexual shade shadow shake shall shame shape share sharp she sheet shelf shell shelter shift shine ' +
    'ship shirt shock shoe shoot shop shore short shortly should shoulder shout show shower shut sick side sight sign signal ' +
    'significant silence silent silk silly silver similar simple simply since sing single sink sir sister sit site situation ' +
    'six size skill skin sky sleep slice slide slight slightly slip slow slowly small smart smell smile smoke smooth snap ' +
    'snow so soap social society sock soft soil soldier solid solution solve some somebody somehow someone something sometimes ' +
    'somewhat somewhere son song soon sorry sort soul sound soup source south southern space speak speaker special specific ' +
    'speech speed spend spirit split sport spot spread spring square stable staff stage stair stamp stand standard star ' +
    'stare start state station stay steal steam steel step stick still stock stomach stone stop store storm story straight ' +
    'strange stranger stream street strength stretch strike string strong strongly structure struggle student study stuff ' +
    'stupid style subject submit succeed success successful such sudden suddenly suffer sugar suggest suit summer sun ' +
    'supply support suppose sure surely surface surprise surround survey survive suspect sweet swim swing switch symbol ' +
    'system table tail take talk tall tank tap tape target task taste tax tea teach teacher team tear technology telephone ' +
    'television tell temperature ten tend term terrible test text than thank thanks that the theater their them themselves ' +
    'then theory there therefore these they thick thin thing think third this those though thought thousand threat threaten ' +
    'three throat through throw thus ticket tie tight till time tiny tip tire tired title to today toe together tomorrow ' +
    'tone tongue tonight too tool tooth top topic total totally touch tough tour toward town toy track trade tradition ' +
    'traditional traffic train transfer transform translate transport travel treat treatment tree trick trip trouble truck ' +
    'true truly trust truth try tube tune turn twelve twenty twice twin two type typical ugly ultimate unable uncle under ' +
    'understand union unit unite universe university unknown unless unlike until unusual up upon upper upset urban us use ' +
    'useful user usual usually vacation valley valuable value variety various vast vegetable vehicle version very victim ' +
    'victory video view village visit visitor voice volume vote wage wait wake walk wall want war warm warn wash waste ' +
    'watch water wave way we weak wealth weapon wear weather wedding week weigh weight welcome well west western wet what ' +
    'whatever wheel when whenever where whereas wherever whether which while whisper white who whole whom whose why wide ' +
    'widely wife wild will willing win wind window wine wing winter wire wise wish with within without woman wonder wonderful ' +
    'wood wooden word work worker world worry worse worst worth would wrap write writer wrong yard year yellow yes yesterday ' +
    'yet you young your yourself youth zero zone zoo'
).split(/\s+/));

function isCommonEnglishWord(clean) {
    if (!clean) return false;
    if (COMMON_ENGLISH_WORDS.has(clean)) return true;

    const len = clean.length;
    if (len < 4) return false;

    const candidates = [];
    if (clean.endsWith('s') && !clean.endsWith('ss')) candidates.push(clean.slice(0, -1));
    if (clean.endsWith('es')) candidates.push(clean.slice(0, -2));
    if (clean.endsWith('ies') && len > 4) candidates.push(clean.slice(0, -3) + 'y');
    if (clean.endsWith('ed') && len > 4) {
        candidates.push(clean.slice(0, -2), clean.slice(0, -1));
        if (len > 5 && clean[len - 3] === clean[len - 4]) candidates.push(clean.slice(0, -3));
    }
    if (clean.endsWith('ing') && len > 5) {
        const stem = clean.slice(0, -3);
        candidates.push(stem, stem + 'e');
        if (stem.length > 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
            candidates.push(stem.slice(0, -1));
        }
    }
    if (clean.endsWith('er') && len > 4) {
        candidates.push(clean.slice(0, -2), clean.slice(0, -1));
        if (len > 5 && clean[len - 3] === clean[len - 4]) candidates.push(clean.slice(0, -3));
    }
    if (clean.endsWith('est') && len > 5) {
        candidates.push(clean.slice(0, -3), clean.slice(0, -2));
        if (len > 6 && clean[len - 4] === clean[len - 5]) candidates.push(clean.slice(0, -4));
    }
    if (clean.endsWith('ly') && len > 4) {
        candidates.push(clean.slice(0, -2));
        if (clean.endsWith('ily')) candidates.push(clean.slice(0, -3) + 'y');
    }
    if (clean.endsWith('y') && len > 4) {
        candidates.push(clean.slice(0, -1), clean.slice(0, -1) + 'e');
    }

    return candidates.some(c => c.length >= 2 && COMMON_ENGLISH_WORDS.has(c));
}

// === SAFE STORAGE ===
function safeGetItem(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
}
function safeSetItem(key, val) {
    try { localStorage.setItem(key, val); } catch (e) {}
}

// === CARD PARSING & SCORING ENGINE ===
const CARD_TOKEN_REGEX = /qu|cl|in|th|er|[a-z]/g;
function tokenizeCards(str) {
    return (str && typeof str === 'string') ? (str.toLowerCase().match(CARD_TOKEN_REGEX) || []) : [];
}

function extractPlayedWords(text) {
    if (!text || typeof text !== 'string') return [];
    const words = [];
    text.split('&').forEach(seg => {
        const letters = [];
        seg.toLowerCase().trim().split(/\s+/).filter(Boolean).forEach(tok => {
            if (!tok.startsWith('-')) letters.push(...tokenizeCards(tok));
        });
        if (letters.length > 0) words.push(letters.join(''));
    });
    return words;
}

function extractUnplayedCards(text) {
    if (!text || typeof text !== 'string') return '';
    const unplayed = [];
    text.replace(/&/g, ' ').toLowerCase().trim().split(/\s+/).filter(Boolean).forEach(tok => {
        if (tok.startsWith('-')) {
            const cards = tokenizeCards(tok.slice(1));
            cards.forEach(c => unplayed.push(`-${c}`));
        }
    });
    return unplayed.join(' ');
}

function hasUnplayedCards(text) {
    return extractUnplayedCards(text).length > 0;
}

function getMaxWordLetterCount(text) {
    const words = extractPlayedWords(text);
    return words.length ? Math.max(...words.map(w => w.length)) : 0;
}

function countCardsInString(text) {
    if (!text || typeof text !== 'string') return 0;
    return text.replace(/&/g, ' ').toLowerCase().trim().split(/\s+/).filter(Boolean)
        .reduce((cnt, tok) => cnt + tokenizeCards(tok.startsWith('-') ? tok.slice(1) : tok).length, 0);
}

function calculateLettersScore(text) {
    if (!text || typeof text !== 'string') return 0;
    const raw = text.replace(/&/g, ' ').toLowerCase().trim().split(/\s+/).filter(Boolean)
        .reduce((tot, tok) => {
            const neg = tok.startsWith('-');
            const pts = tokenizeCards(neg ? tok.slice(1) : tok).reduce((s, c) => s + (LETTER_VALUES[c] || 0), 0);
            return tot + (neg ? -pts : pts);
        }, 0);
    return Math.max(0, raw);
}

function getWordBaseCardPoints(word) {
    const clean = word.toLowerCase().replace(/[^a-z]/g, '');
    return clean ? tokenizeCards(clean).reduce((s, c) => s + (LETTER_VALUES[c] || 0), 0) : 0;
}

function calculateDeckDrawBonus(tokens) {
    if (!tokens || !tokens.length) return { bonus: 0, oddsLabel: '1 in 1' };
    const remaining = { ...QUIDDLER_DECK_COUNTS };
    let deckSize = QUIDDLER_DECK_SIZE;
    let probability = 1.0;

    for (const tok of tokens) {
        const count = remaining[tok] || 0;
        if (count <= 0) {
            probability *= 0.5 / deckSize;
        } else {
            probability *= count / deckSize;
            remaining[tok] = count - 1;
        }
        deckSize -= 1;
    }

    const logRarity = -Math.log10(probability);
    const bonus = Math.round(Math.max(0, (logRarity - 4.0) * 1.5));
    const inv = 1 / probability;
    let oddsLabel = '';
    if (inv >= 1e9) oddsLabel = `1 in ${(inv / 1e9).toFixed(1)}B`;
    else if (inv >= 1e6) oddsLabel = `1 in ${(inv / 1e6).toFixed(1)}M`;
    else if (inv >= 1e3) oddsLabel = `1 in ${Math.round(inv / 1e3)}K`;
    else oddsLabel = `1 in ${Math.max(1, Math.round(inv))}`;

    return { bonus, oddsLabel };
}

function calculateWordDifficulty(word, globalWordCounts) {
    const clean = word.toLowerCase().replace(/[^a-z]/g, '');
    if (!clean) {
        return {
            score: 0, tier: 'Common', isCommonWord: true,
            badgeClass: 'bg-slate-100 text-slate-600',
            pillClass: 'bg-slate-100 text-slate-600 border border-slate-200',
            breakdown: ''
        };
    }

    const tokens = tokenizeCards(clean);
    const letterPoints = tokens.reduce((s, c) => s + (LETTER_VALUES[c] || 0), 0);
    const lengthBonus = Math.max(0, (clean.length - 3) * 4);
    const vowels = (clean.match(/[aeiouy]/g) || []).length;
    const consonantBonus = (vowels / clean.length) <= 0.25 ? 8 : 0;
    const { bonus: deckBonus, oddsLabel } = calculateDeckDrawBonus(tokens);
    const timesPlayed = (globalWordCounts && globalWordCounts[clean]) || 1;
    const rarityBonus = timesPlayed === 1 ? 6 : (timesPlayed === 2 ? 2 : 0);

    const isCommonWord = isCommonEnglishWord(clean);
    const commonPenalty = isCommonWord ? -25 : 0;

    const score = Math.max(1, letterPoints + lengthBonus + consonantBonus + deckBonus + rarityBonus + commonPenalty);

    let tier = 'Common';
    let badgeClass = 'bg-slate-100 text-slate-600';
    let pillClass = 'bg-slate-100 text-slate-700 border border-slate-200';

    if (!isCommonWord) {
        if (score >= 55) {
            tier = 'Legendary';
            badgeClass = 'bg-purple-600 text-white shadow-sm';
            pillClass = 'bg-purple-600 text-white border border-purple-700 shadow-sm';
        } else if (score >= 45) {
            tier = 'Epic';
            badgeClass = 'bg-amber-400 text-brand-900 shadow-sm';
            pillClass = 'bg-amber-400 text-brand-900 border border-amber-500 shadow-sm';
        } else if (score >= 35) {
            tier = 'Rare';
            badgeClass = 'bg-slate-200 text-slate-800 border border-slate-300';
            pillClass = 'bg-slate-200 text-slate-800 border border-slate-300 shadow-sm';
        }
    }

    const parts = [`${letterPoints} card pts`];
    if (lengthBonus > 0) parts.push(`+${lengthBonus} len`);
    if (consonantBonus > 0) parts.push(`+${consonantBonus} consonants`);
    if (deckBonus > 0) parts.push(`+${deckBonus} deck (${oddsLabel})`);
    if (rarityBonus > 0) parts.push(`+${rarityBonus} rare`);
    if (isCommonWord) parts.push('-25 common word');

    return { score, tier, isCommonWord, badgeClass, pillClass, breakdown: parts.join(' • ') };
}

// === DATE, DICTIONARY & ESCAPING HELPERS ===
function getMerriamWebsterUrl(word) {
    const cleaned = String(word || '').replace(/[^a-zA-Z]/g, '').toLowerCase();
    return `https://www.merriam-webster.com/dictionary/${encodeURIComponent(cleaned)}`;
}

function renderClickableWordLink(word, extraClasses = '') {
    const clean = String(word || '').trim();
    if (!clean) return '';
    return `<a href="${getMerriamWebsterUrl(clean)}" target="_blank" rel="noopener noreferrer" title="Look up '${escapeHtml(clean.toUpperCase())}' in Merriam-Webster" class="hover:underline hover:text-brand-600 transition-colors ${extraClasses}">${escapeHtml(clean)}</a>`;
}

function formatDateString(rawDateStr) {
    if (!rawDateStr) return '';
    const d = new Date(rawDateStr);
    if (isNaN(d.getTime())) return rawDateStr;
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const yyyy = d.getFullYear();
    let h = d.getHours();
    const min = String(d.getMinutes()).padStart(2, '0');
    const ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${mm}/${dd}/${yyyy} ${String(h).padStart(2, '0')}:${min} ${ap}`;
}

function extractEntryYear(dateStr) {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) return String(d.getFullYear());
    const m = String(dateStr).match(/\b(20\d{2})\b/);
    if (m) return m[1];
    const shortM = String(dateStr).match(/\/\d{1,2}\/(\d{2})(?:\s|$)/);
    return shortM ? `20${shortM[1]}` : null;
}

function getNormalizedGameKey(dateStr) {
    if (!dateStr) return 'unknown';
    const parsed = new Date(dateStr);
    return !isNaN(parsed.getTime()) ? String(Math.floor(parsed.getTime() / 60000)) : String(dateStr).trim().toLowerCase();
}

function normalizeSheetRow(item) {
    const normalizedScores = Array.isArray(item.scores)
        ? item.scores.map(v => (v === '' || v === null || v === undefined) ? 0 : (Number(v) || 0))
        : [0, 0, 0, 0, 0, 0, 0, 0];
    return {
        ...item,
        player: String(item.player || '').trim(),
        date: formatDateString(item.date),
        scores: normalizedScores,
        longestCount: Number(item.longestCount) || 0,
        total: Number(item.total) || 0,
        words: typeof item.words === 'string' ? item.words : ''
    };
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&')
        .replace(/</g, '<')
        .replace(/>/g, '>')
        .replace(/"/g, '"')
        .replace(/"/g, '"');
}

function escapeJsArg(str) {
    return String(str).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}