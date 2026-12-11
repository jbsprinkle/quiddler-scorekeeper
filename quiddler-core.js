// ============================================================================
// quiddler-core.js — Shared Rules, Deck Odds, RoundLog Engine & Helpers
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
    e: 12, a: 10, i: 8, o: 8,
    l: 6, n: 6, r: 6, s: 6, t: 6, u: 6, y: 6,
    d: 4, g: 4, h: 4, m: 4, p: 4,
    b: 2, c: 2, f: 2, j: 2, k: 2, q: 2, v: 2, w: 2, x: 2, z: 2,
    qu: 2, cl: 2, in: 2, th: 2, er: 2
};

const DOUBLE_LETTER_CARDS = ['qu', 'cl', 'in', 'th', 'er'];

const CARD_ROUNDS = [3, 4, 5, 6, 7, 8, 9, 10].map((cards, id) => ({
    id,
    cards,
    label: `${cards} Cards`
}));

const COMMON_ENGLISH_WORDS = new Set([
    'the','and','for','are','but','not','you','all','any','can','had','her','was','one','our','out','day','get','has','him','his','how','man','new','now','old','see','two','way','who','boy','did','its','let','put','say','she','too','use',
    'that','with','have','this','will','your','from','they','know','want','been','good','much','some','time','very','when','come','here','just','like','long','make','many','more','only','over','such','take','than','them','well','were',
    'what','about','after','again','below','could','every','first','found','great','house','large','learn','never','other','place','plant','point','right','small','sound','spell','still','study','their','there','these','thing','think','three','water','where','which','world','would','write',
    'above','along','began','being','beneath','between','both','build','carry','cause','change','children','city','close','country','earth','enough','father','follow','group','hand','head','high','keep','kind','last','late','leave','life','light','line','little','live','look','might','mother','move','must','name','near','need','next','night','open','own','page','paper','part','people','picture','play','read','real','river','round','same','school','seem','sentence','should','show','side','something','sometimes','soon','start','state','stop','story','talk','tell','those','thought','together','took','tree','turn','under','until','walk','watch','while','white','without','word','work','year','young',
    'cat','cats','dog','dogs','bat','bats','hat','hats','mat','mats','rat','rats','sat','pat','pats','fat','car','cars','bar','bars','far','jar','jars','star','stars','tar','war','wars',
    'bed','beds','red','fed','led','wed','net','nets','pet','pets','set','sets','wet','yet','jet','jets','met','vet','vets',
    'big','dig','fig','figs','pig','pigs','wig','wigs','bin','bins','fin','fins','pin','pins','sin','sins','tin','tins','win','wins',
    'bit','bits','fit','fits','hit','hits','kit','kits','lit','pit','pits','sit','sits','lip','lips','rip','rips','sip','sips','tip','tips','zip','zips',
    'box','fox','boy','boys','toy','toys','joy','cot','cots','dot','dots','got','hot','lot','lots','pot','pots','rot','top','tops','mop','mops','hop','hops','pop','pops',
    'bug','bugs','dug','hug','hugs','jug','jugs','mug','mugs','rug','rugs','tug','tugs','bun','buns','fun','gun','guns','run','runs','sun','suns','bus','cup','cups','cut','cuts','hut','huts','nut','nuts','mud',
    'bag','bags','tag','tags','rag','rags','wag','cap','caps','map','maps','nap','naps','tap','taps','gap','gaps','lap','laps',
    'bad','dad','dads','had','lad','lads','mad','pad','pads','sad','fan','fans','pan','pans','ran','tan','van','vans',
    'day','days','hay','lay','may','pay','pays','ray','rays','say','says','stay','stays','way','ways',
    'eat','eats','beat','beats','heat','heats','meat','meats','neat','seat','seats','treat','treats','wheat',
    'ear','ears','dear','fear','fears','gear','gears','hear','hears','near','tear','tears','wear','wears','year','years',
    'ice','nice','rice','mice','dice','price','prices','slice','slices','spice','spices','twice','voice','voices',
    'age','ages','cage','cages','page','pages','rage','stage','stages','wage','wages',
    'bake','baked','bakes','cake','cakes','fake','fakes','lake','lakes','make','makes','rake','rakes','sake','take','takes','wake','wakes',
    'game','games','name','names','same','tame','came','fame','flame','flames','frame','frames','shame',
    'gate','gates','hate','hates','late','later','mate','mates','plate','plates','rate','rates','skate','skates','state','states',
    'gave','have','save','saved','saves','wave','waved','waves','brave','cave','caves','grave','shave',
    'bike','bikes','hike','hiked','hikes','like','liked','likes','mike','pike',
    'fine','line','lines','mine','nine','pine','pines','shine','shines','vine','vines','wine','wines',
    'fire','fires','hire','hired','hires','tire','tired','tires','wire','wires',
    'bite','bites','kite','kites','site','sites','quite','white','write','writes',
    'dive','dives','five','hive','hives','live','lived','lives','drive','drives',
    'bone','bones','cone','cones','done','gone','none','stone','stones','tone','tones','zone','zones',
    'hope','hoped','hopes','rope','ropes','slope','slopes','cope',
    'note','notes','vote','voted','votes','quote','quotes','wrote',
    'cute','mute','tube','tubes','cube','cubes','huge','rule','ruled','rules','mule','mules',
    'book','books','cook','cooked','cooks','hook','hooks','look','looked','looks','shook','took',
    'cool','cooler','fool','fools','pool','pools','school','schools','stool','stools','tool','tools',
    'boot','boots','foot','root','roots','shoot','shoots',
    'food','foods','good','hood','hoods','mood','moods','wood','woods',
    'moon','noon','soon','spoon','spoons','balloon','balloons',
    'door','doors','floor','floors','poor',
    'boat','boats','coat','coats','float','floats','goat','goats','throat',
    'road','roads','load','loads','toad','toads',
    'rain','rained','rains','brain','brains','chain','chains','drain','drains','gain','gains','main','pain','pains','plain','train','trains',
    'tail','tails','fail','failed','fails','mail','mailed','mails','nail','nails','pail','sail','sailed','sails','snail','snails','trail','trails',
    'wait','waited','waits','bait','paint','painted','paints',
    'ball','balls','call','called','calls','fall','falls','hall','halls','mall','small','tall','wall','walls',
    'bell','bells','cell','cells','fell','hell','sell','sells','shell','shells','smell','smells','spell','spells','tell','tells','well','wells','yell','yelled','yells',
    'bill','bills','fill','filled','fills','hill','hills','kill','killed','kills','mill','mills','pill','pills','spill','spills','still','will',
    'doll','dolls','roll','rolled','rolls','troll','trolls',
    'full','pull','pulled','pulls','bull','bulls',
    'back','backs','black','crack','cracks','pack','packed','packs','rack','racks','sack','sacks','snack','snacks','stack','stacks','track','tracks',
    'deck','decks','neck','necks','check','checked','checks',
    'kick','kicked','kicks','lick','licked','licks','pick','picked','picks','quick','sick','stick','sticks','thick','trick','tricks',
    'clock','clocks','dock','docks','lock','locked','locks','rock','rocked','rocks','sock','socks','stock','stocks',
    'duck','ducks','luck','lucky','stuck','truck','trucks',
    'and','band','bands','hand','handed','hands','land','landed','lands','sand','stand','stands',
    'bend','bends','end','ended','ends','friend','friends','lend','lends','mend','send','sends','spend','spends',
    'find','finds','kind','kinds','mind','minds','wind','winds','blind','grind',
    'bond','bonds','fond','pond','ponds',
    'bank','banks','blank','drank','rank','ranks','sank','tank','tanks','thank','thanks',
    'drink','drinks','link','links','pink','sink','sinks','think','thinks','wink',
    'long','longer','song','songs','strong','wrong',
    'bring','brings','king','kings','ring','rings','sing','sings','spring','springs','string','strings','swing','swings','thing','things','wing','wings',
    'hung','lung','lungs','rung','sung','young',
    'best','chest','chests','nest','nests','rest','rested','rests','test','tested','tests','west',
    'cost','costs','lost','most','post','posts',
    'dust','just','must','rust','trust','trusted','trusts',
    'fast','faster','last','lasted','lasts','past',
    'fish','fished','fishes','dish','dishes','wish','wished','wishes',
    'ship','ships','shop','shopped','shops','shut','shuts',
    'chin','chip','chips','chop','chopped','chops','church','lunch','lunches','much','rich','such','touch','touched','touches',
    'bath','baths','both','cloth','clothes','clothing','math','path','paths','teeth','tooth','with',
    'thin','thing','things','think','thinking','third','thirsty','this','those','though','thought','three','through','throw','throws',
    'blue','clue','clues','glue','true','fruit','fruits','juice','suit','suits',
    'green','queen','queens','screen','screens','seen','sheep','sheet','sheets','sleep','sleeps','street','streets','sweet','sweets','tree','trees','week','weeks','wheel','wheels',
    'clean','cleaned','cleaner','cleans','clear','cleared','clearly','cream','dream','dreamed','dreams','leaf','leaves','mean','means','please','pleased','sea','team','teams',
    'bread','dead','head','heads','heavy','ready','spread',
    'bear','bears','bread','break','breaks','great','pear','pears','steak','steaks','wear','wears',
    'bird','birds','dirt','dirty','girl','girls','shirt','shirts','skirt','skirts','third',
    'burn','burned','burns','church','hurt','hurts','nurse','nurses','purse','turn','turned','turns',
    'born','corn','corner','corners','fork','forks','form','formed','forms','horse','horses','morning','north','short','shorter','sport','sports','storm','storms','story','worn',
    'dark','darker','farm','farmer','farmers','farms','hard','harder','park','parked','parks','part','parts','party','sharp','smart','start','started','starts','yard','yards',
    'brown','clown','clowns','cow','cows','crowd','crowds','down','flower','flowers','how','now','power','powers','shower','showers','town','towns',
    'cloud','clouds','count','counted','counts','found','ground','grounds','hour','hours','house','houses','loud','louder','mouse','mouth','mouths','our','ours','out','outside','round','shout','shouted','shouts','sound','sounds','south',
    'boil','boiled','boils','coin','coins','join','joined','joins','noise','noises','oil','point','pointed','points','soil','voice','voices',
    'boy','boys','enjoy','enjoyed','enjoys','joy','toy','toys',
    'draw','draws','law','laws','paw','paws','raw','saw','straw','straws',
    'caught','daughter','taught','bought','brought','fought','thought',
    'eight','fight','fights','flight','flights','high','higher','light','lights','might','night','nights','right','rights','sight','sights','tight',
    'love','loved','loves','lovely','lover','come','comes','coming','some','something','someone','sometimes','somewhere','son','sons','ton','tons','won','money','honey','monkey','monkeys',
    'mother','brother','brothers','other','others','another','father','fathers','weather','feather','feathers','leather','together',
    'over','under','after','water','waters','paper','papers','sister','sisters','winter','summer','dinner','finger','fingers','silver','river','rivers','never','ever','every',
    'apple','apples','able','table','tables','little','middle','bottle','bottles','people','purple','simple','circle','circles','uncle','uncles',
    'happy','happier','baby','babies','body','bodies','city','cities','copy','copies','dirty','easy','easier','family','families','funny','funnier','heavy','lady','ladies','lucky','many','party','parties','pretty','puppy','puppies','ready','sorry','story','stories','sunny','very',
    'open','opened','opens','over','only','once','one','ones','our','out','own','owned','owns',
    'use','used','uses','using','user','users','usual','usually',
    'walk','walked','walking','walks','talk','talked','talking','talks','work','worked','working','works','worker','workers',
    'want','wanted','wanting','wants','watch','watched','watching','watches','wash','washed','washing','washes',
    'play','played','playing','plays','player','players','stay','stayed','staying','stays',
    'help','helped','helping','helps','helper','helpers','jump','jumped','jumping','jumps',
    'ask','asked','asking','asks','answer','answered','answering','answers',
    'call','called','calling','calls','clean','cleaned','cleaning','cleans',
    'cook','cooked','cooking','cooks','count','counted','counting','counts',
    'dance','danced','dances','dancing','close','closed','closes','closing',
    'change','changed','changes','changing','chance','chances','choose','chose','chosen',
    'cold','colder','gold','golden','hold','holding','holds','old','older','sold','told',
    'kind','find','mind','wind','behind','child','children','wild',
    'most','post','almost','ghost','ghosts','host','hosts',
    'both','only','open','over','also','into','onto','upon','within','without','about','above','across','after','against','along','among','around','before','behind','below','beside','besides','between','beyond','during','except','inside','outside','since','through','throughout','toward','towards','under','underneath','until'
]);

function safeGetItem(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
}

function safeSetItem(key, val) {
    try { localStorage.setItem(key, val); } catch (e) {}
}

function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, ch => ({
        '&': '&', '<': '<', '>': '>', '"': '"', "'": "'"
    }[ch]));
}

function escapeJsArg(str) {
    return String(str ?? '')
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/"/g, '"');
}

function getMerriamWebsterUrl(word) {
    const cleaned = String(word || '').replace(/\s+/g, '').toLowerCase().trim();
    return `https://www.merriam-webster.com/dictionary/${encodeURIComponent(cleaned)}`;
}

function renderClickableWordLink(word, extraClasses = '') {
    const trimmed = String(word || '').trim();
    if (!trimmed) return '';
    return `<a href="${getMerriamWebsterUrl(trimmed)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" title="Look up '${escapeHtml(trimmed)}' in Merriam-Webster" class="hover:underline hover:text-brand-600 transition-colors ${extraClasses}">${escapeHtml(trimmed)}</a>`;
}

function formatDateString(rawDate) {
    if (!rawDate) return '';
    const d = rawDate instanceof Date ? rawDate : new Date(rawDate);
    if (isNaN(d.getTime())) return String(rawDate).trim();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const yyyy = d.getFullYear();
    let hours = d.getHours();
    const mins = String(d.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${mm}/${dd}/${yyyy} ${hours}:${mins} ${ampm}`;
}

function extractEntryYear(dateStr) {
    if (!dateStr) return '';
    const str = String(dateStr).trim();
    const slashMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (slashMatch) return slashMatch[3];
    const isoMatch = str.match(/^(\d{4})-\d{1,2}-\d{1,2}/);
    if (isoMatch) return isoMatch[1];
    const d = new Date(str);
    if (!isNaN(d.getTime())) return String(d.getFullYear());
    return '';
}

function getNormalizedGameKey(dateStr) {
    if (!dateStr) return 'unknown';
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const h = String(d.getHours()).padStart(2, '0');
        const min = String(d.getMinutes()).padStart(2, '0');
        return `${y}-${m}-${day} ${h}:${min}`;
    }
    return String(dateStr).trim();
}

function normalizeSheetRow(item) {
    const scores = Array.isArray(item.scores) ? item.scores : [
        Number(item.c3) || 0, Number(item.c4) || 0, Number(item.c5) || 0, Number(item.c6) || 0,
        Number(item.c7) || 0, Number(item.c8) || 0, Number(item.c9) || 0, Number(item.c10) || 0
    ];
    return {
        player: String(item.player || item.name || '').trim(),
        date: formatDateString(item.date),
        scores,
        longestCount: Number(item.longestCount ?? item.longestWords) || 0,
        total: Number(item.total ?? item.totalScore) || 0,
        words: String(item.words ?? item.wordsPlayed ?? '').trim()
    };
}

function normalizeRoundLogRow(rr) {
    return {
        date: formatDateString(rr.date),
        player: String(rr.player || '').trim(),
        round: Number(rr.round) || 0,
        rawCards: String(rr.rawCards || '').trim(),
        wordsFormed: String(rr.wordsFormed || '').trim(),
        unplayedCards: String(rr.unplayedCards || '').trim(),
        roundScore: Number(rr.roundScore) || 0,
        wonLW: rr.wonLW === true || String(rr.wonLW).toLowerCase() === 'yes',
        wentDownFirst: rr.wentDownFirst === true || String(rr.wentDownFirst).toLowerCase() === 'yes'
    };
}

// ============================================================================
// TOKENIZATION & EXACT RAW-CARD PARSER
// ============================================================================

function tokenizeCards(str) {
    const tokens = [];
    const s = str.toLowerCase().trim();
    let i = 0;
    while (i < s.length) {
        if (s[i] === ' ') { i++; continue; }
        const two = s.slice(i, i + 2);
        if (LETTER_VALUES[two] !== undefined) {
            tokens.push(two);
            i += 2;
        } else if (LETTER_VALUES[s[i]] !== undefined) {
            tokens.push(s[i]);
            i += 1;
        } else {
            i += 1;
        }
    }
    return tokens;
}

/**
 * Parses a RawCards string (e.g. "c r y & th e -z") into exact played words,
 * played card tokens, unplayed card tokens, and unplayed penalty points.
 */
function parseRawCardTokens(rawCards) {
    const result = {
        words: [],           // [{ word, tokens, basePts, isSingleWord }]
        playedTokens: [],    // ['c', 'r', 'y', 'th', 'e']
        unplayedTokens: [],  // ['z']
        unplayedPenalty: 0,  // 14
        isCleanHand: true
    };
    if (!rawCards || typeof rawCards !== 'string') return result;

    const cleanStr = rawCards.toLowerCase().replace(/[^a-z&\-\s]/g, '');
    const groups = cleanStr.split('&');

    groups.forEach(group => {
        const wordsInGroup = group.trim().split(/\s+/).filter(Boolean);
        let currentWord = '';
        let currentTokens = [];
        let currentPts = 0;

        wordsInGroup.forEach(part => {
            if (part.startsWith('-')) {
                const sub = part.slice(1);
                if (LETTER_VALUES[sub] !== undefined) {
                    result.unplayedTokens.push(sub);
                    result.unplayedPenalty += LETTER_VALUES[sub];
                } else {
                    const toks = tokenizeCards(sub);
                    toks.forEach(t => {
                        result.unplayedTokens.push(t);
                        result.unplayedPenalty += LETTER_VALUES[t] || 0;
                    });
                }
            } else {
                const toks = LETTER_VALUES[part] !== undefined ? [part] : tokenizeCards(part);
                toks.forEach(t => {
                    currentWord += t;
                    currentTokens.push(t);
                    currentPts += LETTER_VALUES[t] || 0;
                    result.playedTokens.push(t);
                });
            }
        });

        if (currentWord.length >= 2) {
            result.words.push({
                word: currentWord,
                tokens: currentTokens,
                basePts: currentPts
            });
        }
    });

    result.isCleanHand = result.unplayedTokens.length === 0 && result.words.length > 0;
    return result;
}

function calculateLettersScore(str) {
    if (!str || typeof str !== 'string') return 0;
    const cleanStr = str.toLowerCase().replace(/[^a-z&\-\s]/g, '');
    const groups = cleanStr.split('&');
    let totalScore = 0;

    groups.forEach(group => {
        const words = group.trim().split(/\s+/).filter(Boolean);
        words.forEach(word => {
            const isSubtract = word.startsWith('-');
            const sub = isSubtract ? word.slice(1) : word;
            if (!sub) return;
            let pts = 0;
            if (LETTER_VALUES[sub] !== undefined) {
                pts = LETTER_VALUES[sub];
            } else {
                tokenizeCards(sub).forEach(t => { pts += LETTER_VALUES[t] || 0; });
            }
            totalScore += isSubtract ? -pts : pts;
        });
    });

    return totalScore;
}

function getWordBaseCardPoints(word, explicitTokens = null) {
    const tokens = Array.isArray(explicitTokens) && explicitTokens.length
        ? explicitTokens
        : tokenizeCards(String(word || '').toLowerCase().replace(/[^a-z]/g, ''));
    return tokens.reduce((sum, t) => sum + (LETTER_VALUES[t] || 0), 0);
}

function countCardsInString(str) {
    if (!str || typeof str !== 'string') return 0;
    const cleanStr = str.toLowerCase().replace(/[^a-z&\-\s]/g, '');
    let totalCards = 0;
    cleanStr.split('&').forEach(group => {
        group.trim().split(/\s+/).filter(Boolean).forEach(word => {
            const sub = word.startsWith('-') ? word.slice(1) : word;
            if (!sub) return;
            totalCards += LETTER_VALUES[sub] !== undefined ? 1 : tokenizeCards(sub).length;
        });
    });
    return totalCards;
}

function getMaxWordLetterCount(str) {
    if (!str || typeof str !== 'string') return 0;
    const cleanStr = str.toLowerCase().replace(/[^a-z&\-\s]/g, '');
    let maxLen = 0;
    cleanStr.split('&').forEach(group => {
        let currentWord = '';
        group.trim().split(/\s+/).filter(Boolean).forEach(part => {
            if (!part.startsWith('-')) currentWord += part;
        });
        if (currentWord.length >= 2 && currentWord.length > maxLen) {
            maxLen = currentWord.length;
        }
    });
    return maxLen;
}

function extractPlayedWords(str) {
    if (!str || typeof str !== 'string') return [];
    const cleanStr = str.toLowerCase().replace(/[^a-z&\-\s]/g, '');
    const wordsList = [];
    cleanStr.split('&').forEach(group => {
        let currentWord = '';
        group.trim().split(/\s+/).filter(Boolean).forEach(part => {
            if (!part.startsWith('-')) currentWord += part;
        });
        if (currentWord.length >= 2) wordsList.push(currentWord);
    });
    return wordsList;
}

function extractUnplayedCards(str) {
    if (!str || typeof str !== 'string') return '';
    const cleanStr = str.toLowerCase().replace(/[^a-z&\-\s]/g, '');
    const unplayed = [];
    cleanStr.split('&').forEach(group => {
        group.trim().split(/\s+/).filter(Boolean).forEach(part => {
            if (part.startsWith('-') && part.length > 1) unplayed.push(part);
        });
    });
    return unplayed.join(' ');
}

function hasUnplayedCards(str) {
    if (!str || typeof str !== 'string') return false;
    return /(?:^|[\s&])-[a-z]/i.test(str);
}

// ============================================================================
// 118-CARD DECK PROBABILITY & WORD DIFFICULTY ENGINE
// ============================================================================

function computeWordDeckProbability(tokens) {
    if (!tokens.length) return { probability: 1, scarcityPenalty: 0 };
    const needed = {};
    tokens.forEach(t => { needed[t] = (needed[t] || 0) + 1; });

    let prob = 1;
    let drawn = 0;
    for (const [card, countNeeded] of Object.entries(needed)) {
        const available = QUIDDLER_DECK_COUNTS[card] || 1;
        for (let k = 0; k < countNeeded; k++) {
            const remAvail = Math.max(0.25, available - k);
            const remDeck = Math.max(1, QUIDDLER_DECK_SIZE - drawn);
            prob *= (remAvail / remDeck);
            drawn += 1;
        }
    }

    const expectedProb = Math.pow(6 / QUIDDLER_DECK_SIZE, tokens.length);
    const relativeScarcity = expectedProb / Math.max(prob, 1e-25);
    const scarcityBonus = Math.max(0, Math.round(Math.log2(relativeScarcity) * 1.6));
    return { probability: prob, scarcityBonus };
}

function isEverydayEnglishWord(cleanWord) {
    if (COMMON_ENGLISH_WORDS.has(cleanWord)) return true;

    const suffixes = ['ing', 'ed', 'er', 'ers', 'est', 'ly', 's', 'es'];
    for (const suf of suffixes) {
        if (cleanWord.length > suf.length + 2 && cleanWord.endsWith(suf)) {
            const stem = cleanWord.slice(0, -suf.length);
            if (COMMON_ENGLISH_WORDS.has(stem)) return true;
            if (COMMON_ENGLISH_WORDS.has(stem + 'e')) return true;
            if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
                if (COMMON_ENGLISH_WORDS.has(stem.slice(0, -1))) return true;
            }
        }
    }
    return false;
}

/**
 * Calculates word difficulty. Accepts optional explicitTokens from RoundLog RawCards
 * so words played with single letters (t+h+e) vs double-letter cards (th+e) score accurately.
 */
function calculateWordDifficulty(word, globalWordCounts = {}, explicitTokens = null) {
    const clean = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!clean) {
        return {
            score: 0, tier: 'Common', isCommonWord: true,
            badgeClass: 'bg-slate-100 text-slate-600',
            pillClass: 'bg-slate-100 text-slate-700 border border-slate-300',
            breakdown: 'No letters'
        };
    }

    const tokens = Array.isArray(explicitTokens) && explicitTokens.length ? explicitTokens : tokenizeCards(clean);
    const letterPoints = tokens.reduce((sum, t) => sum + (LETTER_VALUES[t] || 0), 0);
    const lengthBonus = Math.max(0, (clean.length - 3) * 4);

    const vowels = (clean.match(/[aeiouy]/g) || []).length;
    const vowelRatio = vowels / clean.length;
    const consonantBonus = vowelRatio <= 0.25 ? 8 : 0;

    const { scarcityBonus } = computeWordDeckProbability(tokens);

    const timesPlayed = globalWordCounts[clean] || 1;
    const rarityBonus = timesPlayed === 1 ? 6 : (timesPlayed === 2 ? 2 : 0);

    const commonFlag = isEverydayEnglishWord(clean);
    const commonPenalty = commonFlag ? -25 : 0;

    const rawScore = Math.max(1, letterPoints + lengthBonus + consonantBonus + scarcityBonus + rarityBonus + commonPenalty);

    const parts = [`${letterPoints} card pts`];
    if (lengthBonus > 0) parts.push(`+${lengthBonus} length`);
    if (consonantBonus > 0) parts.push(`+${consonantBonus} low-vowel`);
    if (scarcityBonus > 0) parts.push(`+${scarcityBonus} deck odds`);
    if (rarityBonus > 0) parts.push(`+${rarityBonus} ${timesPlayed === 1 ? '1st-time' : '2x'} rarity`);
    if (commonPenalty < 0) parts.push(`${commonPenalty} common word`);

    let tier = 'Common';
    let badgeClass = 'bg-slate-100 text-slate-700';
    let pillClass = 'bg-slate-100 text-slate-700 border border-slate-300';

    if (!commonFlag) {
        if (rawScore >= 55) {
            tier = 'Legendary';
            badgeClass = 'bg-purple-600 text-white shadow-sm';
            pillClass = 'bg-purple-600 text-white border border-purple-700 shadow-sm';
        } else if (rawScore >= 45) {
            tier = 'Epic';
            badgeClass = 'bg-amber-400 text-brand-900 shadow-sm';
            pillClass = 'bg-amber-400 text-brand-900 border border-amber-500 shadow-sm';
        } else if (rawScore >= 35) {
            tier = 'Rare';
            badgeClass = 'bg-slate-200 text-slate-800 border border-slate-300';
            pillClass = 'bg-slate-200 text-slate-800 border border-slate-300';
        }
    }

    return {
        score: rawScore,
        tier,
        isCommonWord: commonFlag,
        badgeClass,
        pillClass,
        breakdown: parts.join(' • ')
    };
}

// ============================================================================
// ROUNDLOG INDEXING & ANALYTICS ENGINE
// ============================================================================

/**
 * Builds fast O(1) lookup structures from RoundLog rows:
 * - byGameKey: { [gameKey]: RoundLogRow[] }
 * - byPlayer: { [player]: RoundLogRow[] }
 * - wordContextMap: { [`${gameKey}||${player}||${word}`]: { round, wonLW, wentDownFirst, tokens } }
 * - trackedFirstOutGameKeys: Set of gameKeys where at least 1 player has wentDownFirst === true
 */
function buildRoundLogIndex(roundLogRows) {
    const byGameKey = {};
    const byPlayer = {};
    const wordContextMap = {};
    const trackedFirstOutGameKeys = new Set();

    (roundLogRows || []).forEach(rr => {
        const gKey = getNormalizedGameKey(rr.date);
        if (!byGameKey[gKey]) byGameKey[gKey] = [];
        byGameKey[gKey].push(rr);

        if (rr.player) {
            if (!byPlayer[rr.player]) byPlayer[rr.player] = [];
            byPlayer[rr.player].push(rr);
        }

        if (rr.wentDownFirst) {
            trackedFirstOutGameKeys.add(gKey);
        }

        // Parse exact card tokens from RawCards for word context & difficulty accuracy
        const parsed = parseRawCardTokens(rr.rawCards);
        parsed.words.forEach(wObj => {
            const ctxKey = `${gKey}||${rr.player}||${wObj.word}`;
            if (!wordContextMap[ctxKey]) {
                wordContextMap[ctxKey] = {
                    round: rr.round,
                    wonLW: Boolean(rr.wonLW),
                    wentDownFirst: Boolean(rr.wentDownFirst),
                    tokens: wObj.tokens
                };
            }
        });
    });

    // Sort rounds inside each game by round ascending
    Object.values(byGameKey).forEach(list => {
        list.sort((a, b) => (a.round || 0) - (b.round || 0));
    });

    return {
        byGameKey,
        byPlayer,
        wordContextMap,
        trackedFirstOutGameKeys
    };
}