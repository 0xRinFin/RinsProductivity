import { invoke } from '@tauri-apps/api/core';

/* ===== QUIZ DATA ===== */
const QUIZZES = {
    'cs-math': [
        { q: "What is 17 mod 5?", opts: ["2", "3", "4", "5"], a: 1, e: "17 = 3·5 + 2." },
        { q: "Which logical connective is true only when both operands are true?", opts: ["OR", "XOR", "AND", "NAND"], a: 2, e: "AND requires both true." },
        { q: "Pigeonhole: socks from a 4-color drawer to guarantee a pair?", opts: ["4", "5", "6", "9"], a: 1, e: "Worst case: 4 different. The 5th forces a match." },
        { q: "A tree with n nodes has exactly how many edges?", opts: ["n", "n-1", "n+1", "2n"], a: 1, e: "Trees are connected and acyclic: n−1 edges." },
        { q: "Gödel's First Incompleteness Theorem states:", opts: ["Every proof is finite", "True-but-unprovable statements exist in any sufficiently expressive consistent system", "All truths are provable", "Every algorithm halts"], a: 1, e: "Sufficiently expressive consistent systems are incomplete." }
    ],
    'cs-prog': [
        { q: "<code>int *p = &amp;x;</code> does what?", opts: ["Copy of x", "Pointer to x", "Allocates x", "Dereferences x"], a: 1, e: "&x takes the address." },
        { q: "<code>printf(\"%d\", 5 &amp; 3);</code> prints?", opts: ["0", "1", "3", "5"], a: 1, e: "101 & 011 = 001 = 1." },
        { q: "Which CSAPP lab involves defusing a binary \"bomb\"?", opts: ["Attack lab", "Buffer lab", "Bomb lab", "Cache lab"], a: 2, e: "The Bomb Lab." },
        { q: "RAII stands for?", opts: ["Resource Acquisition Is Initialization", "Random Access I/O Interface", "Runtime Allocation Inline Implementation", "Recursive Allocation In Iterators"], a: 0, e: "Ties resource lifetime to object lifetime." },
        { q: "What is a use-after-free?", opts: ["Free twice", "Access after free", "Forget to free", "Free unallocated"], a: 1, e: "Using a pointer after free() — often leads to RCE." }
    ],
    'cs-dsa': [
        { q: "Hash table insert worst-case with good hash?", opts: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], a: 0, e: "Average O(1). Worst case only with degenerate hash." },
        { q: "Which sort is O(n log n) worst case AND stable?", opts: ["Quicksort", "Heapsort", "Mergesort", "Selection sort"], a: 2, e: "Mergesort." },
        { q: "Dijkstra requires what?", opts: ["All edges positive", "All edges negative", "Edges sorted", "No requirements"], a: 0, e: "Non-negative weights." },
        { q: "Red-black tree guarantees?", opts: ["O(log n) worst-case", "O(1) insert", "No overhead", "In-order not preserved"], a: 0, e: "Self-balancing BSTs." }
    ],
    'cs-arch': [
        { q: "TLB caches?", opts: ["Virtual-to-physical address translations", "Time-locked bus", "Thread-local buffer", "Type-length buffer"], a: 0, e: "Recent page translations." },
        { q: "Cache line typically holds?", opts: ["1 byte", "1 word", "64 bytes", "1 page"], a: 2, e: "Modern x86: 64 bytes." },
        { q: "RISC vs CISC?", opts: ["RISC has variable-length instructions", "RISC uses load/store", "CISC always faster", "RISC has more instructions"], a: 1, e: "RISC restricts memory access to load/store." },
        { q: "Branch predictor?", opts: ["Function pointer cache", "Hardware that guesses branch outcomes", "Debugger", "Memory protection"], a: 1, e: "Predicts to keep pipeline full." }
    ],
    'cs-os': [
        { q: "COW optimizes?", opts: ["Disk I/O", "Process creation — pages shared until modified", "Network", "Scheduling"], a: 1, e: "fork() shares pages until written." },
        { q: "Process vs thread?", opts: ["Same", "Processes share memory", "Threads share address space", "Threads always different cores"], a: 2, e: "Threads share address space." },
        { q: "Deadlock requires?", opts: ["Overheating", "4 Coffman conditions", "Too many threads", "Too much RAM"], a: 1, e: "Mutual exclusion, hold-and-wait, no preemption, circular wait." },
        { q: "Syscall is?", opts: ["User-mode function", "Controlled kernel entry via defined interface", "Compiler intrinsic", "User-space IRQ"], a: 1, e: "User-kernel boundary." }
    ],
    'cs-net': [
        { q: "TCP is OSI layer?", opts: ["Network", "Transport", "Session", "Application"], a: 1, e: "Transport layer." },
        { q: "TCP handshake packets?", opts: ["2", "3", "4", "6"], a: 1, e: "SYN, SYN-ACK, ACK." },
        { q: "TLS adds what TCP lacks?", opts: ["Reliability", "Confidentiality & authenticity", "Routing", "Flow control"], a: 1, e: "Encryption + certs." },
        { q: "HTTPS port?", opts: ["80", "443", "21", "22"], a: 1, e: "443." }
    ],
    'cs-db': [
        { q: "ACID?", opts: ["Atomicity, Consistency, Isolation, Durability", "Access, Cache, Index, Disk", "Atomic, Cached, Inlined, Distributed", "Async, Concurrent, Idempotent, Durable"], a: 0, e: "Transaction guarantees." },
        { q: "BCNF?", opts: ["Index type", "For every FD X→Y, X is a superkey", "Backup format", "Query language"], a: 1, e: "Stronger than 3NF." },
        { q: "B-tree index?", opts: ["Compression", "Sorted for O(log n) lookups", "Encrypts rows", "Replicates data"], a: 1, e: "Maintains sorted order." }
    ],
    'cs-se': [
        { q: "Linker?", opts: ["Source to machine code", "Combines objects, resolves symbols", "Optimizes loops", "Parses"], a: 1, e: "Produces executable." },
        { q: "Between parsing and codegen?", opts: ["Lexing", "Semantic analysis & IR", "Linking", "Packing"], a: 1, e: "AST → SSA → codegen." },
        { q: "Name mangling?", opts: ["Hashing for security", "Encoding signatures for overloading", "Encrypting symbols", "Compressing debug info"], a: 1, e: "C++ overload support." }
    ],
    're-asm': [
        { q: "x86-64 SysV first integer arg?", opts: ["RAX", "RCX", "RDI", "RSI"], a: 2, e: "RDI, RSI, RDX, RCX, R8, R9." },
        { q: "x86 <code>leave</code>?", opts: ["Returns", "ESP=EBP, pop EBP", "Halts", "Clears regs"], a: 1, e: "Restores frame." },
        { q: "ARM <code>BL</code>?", opts: ["Branch & link, saves LR", "Branch if less", "Block load", "Branch w/ literal"], a: 0, e: "LR = PC+4, then branch." },
        { q: "MSVC <code>this</code> in ECX = ?", opts: ["cdecl", "stdcall", "fastcall", "thiscall"], a: 3, e: "thiscall." },
        { q: "Why compiler asm is easier?", opts: ["It isn't", "Consistent idioms", "Has comments", "Hand-written simpler"], a: 1, e: "Recognisable patterns." }
    ],
    're-tools': [
        { q: "Free NSA decompiler?", opts: ["IDA", "Ghidra", "Binary Ninja", "Hopper"], a: 1, e: "Ghidra (2019)." },
        { q: "Scylla (x64dbg)?", opts: ["Decompiler", "Dumps process, rebuilds imports", "Packer", "VM detector"], a: 1, e: "Import reconstruction." },
        { q: "Windows kernel debugger?", opts: ["x64dbg", "GDB", "WinDbg", "lldb"], a: 2, e: "WinDbg." },
        { q: "Frida?", opts: ["Disassembler", "DBI with JS injection", "Kernel driver", "Fuzzer"], a: 1, e: "Hook & modify at runtime." }
    ],
    're-fmt': [
        { q: "PE IAT at runtime?", opts: ["Strings", "Pointers to imported functions", "File offsets", "Section sizes"], a: 1, e: "Resolved function addresses." },
        { q: "ELF lazy binding?", opts: [".text", ".plt/.got", ".data", ".bss"], a: 1, e: "PLT/GOT." },
        { q: "Mach-O two-level namespace?", opts: ["Compression", "Symbol name + library reference", "Hashing", "Encryption"], a: 1, e: "Avoids collisions." },
        { q: "After PE DOS stub?", opts: ["Sections", "NT headers", "Entry point", "Resources"], a: 1, e: "'PE\0\0' signature." }
    ],
    're-os': [
        { q: "PEB?", opts: ["Process Environment Block", "Protected Execution Block", "Physical Extension Buffer", "Page Entry Block"], a: 0, e: "User-mode process info." },
        { q: "Linux vDSO?", opts: ["Disk image", "Kernel-mapped shared object for fast syscalls", "Debugger", "Syscall"], a: 1, e: "Fast-path syscalls." },
        { q: "AT_RANDOM?", opts: ["Random PIDs", "16 bytes for stack canary etc.", "Random file", "/dev/urandom seed"], a: 1, e: "Loader randomness." },
        { q: "SEH?", opts: ["Simple Encryption Handler", "Structured Exception Handling", "Kernel API", "Network protocol"], a: 1, e: "Exception propagation." }
    ],
    're-static': [
        { q: "High entropy section?", opts: ["Code", "Packed/encrypted", "Debug symbols", "Resources"], a: 1, e: "Compressed/encrypted → uniform bytes." },
        { q: "AES S-box starts?", opts: ["63 7c 77 7b", "ff ff ff ff", "00 01 02 03", "Random"], a: 0, e: "Fixed by spec." },
        { q: "CAPA?", opts: ["Decompiler", "Capability reports (reads registry, sends HTTP, ...)", "Memory layout", "Compiler version"], a: 1, e: "Behavior reporting." },
        { q: "Why rename functions?", opts: ["Required", "Persists annotations in DB", "Speeds disassembler", "Removes comments"], a: 1, e: "Externalize mental model." }
    ],
    're-dynamic': [
        { q: "API hooking?", opts: ["HTTP replacement", "Intercepting calls (jump overwrite) to observe/alter", "Sniffer", "Optimization"], a: 1, e: "Used by malware & analysts." },
        { q: "INetSim/Fakenet?", opts: ["Speed VM", "Simulate internet to contain malware", "Encrypt samples", "Bypass AV"], a: 1, e: "Fake services." },
        { q: "Patch-and-diff?", opts: ["Two binaries", "Change a byte, observe", "Diff source", "Version control"], a: 1, e: "Single-variable experiments." },
        { q: "PIN & Frida stalker?", opts: ["Decompilers", "DBI frameworks", "Packers", "Static analyzers"], a: 1, e: "Per-instruction injection." }
    ],
    're-mal': [
        { q: "Find OEP of UPX binary?", opts: ["Run it", "HW breakpoint on UPX1 memory access", "Decompile", "Strings"], a: 1, e: "Catch unpack completion." },
        { q: "IcedID is a:", opts: ["Ransomware", "Loader/broker", "Stealer", "Worm"], a: 1, e: "First-stage loader." },
        { q: "VM snapshot purpose?", opts: ["Save space", "Restore clean state fast", "Hide from AV", "Speed analysis"], a: 1, e: "Rollback hygiene." },
        { q: "Live malware analysis best practice?", opts: ["Disable firewall", "Isolated network, no shared folders, fake internet", "Main workstation", "USB for samples"], a: 1, e: "Full isolation." }
    ],
    're-anti': [
        { q: "<code>PEB-&gt;BeingDebugged</code> checks?", opts: ["Signed", "Debugger attached", "64-bit", "DEP"], a: 1, e: "Debugger presence." },
        { q: "CFF transforms code by?", opts: ["Encrypting", "Big switch-dispatched loop driven by state", "Compiling", "Packing"], a: 1, e: "Dispatcher loop." },
        { q: "ScyllaHide?", opts: ["File hider", "Hides debugger from anti-debug", "Encrypts binaries", "Compresses logs"], a: 1, e: "Anti-debug neutralizer." },
        { q: "angr?", opts: ["Disassembler", "Symbolic execution platform", "Packer", "Fuzzer"], a: 1, e: "Symbolic paths." }
    ],
    're-advanced': [
        { q: "ETW?", opts: ["Protocol", "Kernel tracing facility used by EDRs", "Debugger", "FS filter"], a: 1, e: "EDR telemetry." },
        { q: "AFL?", opts: ["American Fuzzy Lop (fuzzer)", "Advanced File Lister", "Anti-Forensics Library", "Apple Firmware Loader"], a: 0, e: "Coverage-guided fuzzer." },
        { q: "iOS ObjC runtime helps RE because:", opts: ["Encrypted", "objc_msgSend with selectors enables easy hooking", "Doesn't exist", "Java"], a: 1, e: "Selector dispatch." },
        { q: "BinDiff?", opts: ["Source diff", "Function-level binary similarity", "Binary patching", "Decompiler"], a: 1, e: "Cluster & patch analysis." }
    ],
    'ct-logic': [
        { q: "All humans mortal; Socrates human; ∴ Socrates mortal.", opts: ["Valid & sound", "Valid unsound", "Invalid", "Unsound only"], a: 0, e: "Valid form (Barbara), true premises." },
        { q: "False dilemma?", opts: ["Trick Q", "Only 2 options presented when more exist", "Proof", "Cogito"], a: 1, e: "Artificial restriction." },
        { q: "'This sentence is false' shows?", opts: ["Lying", "Liar paradox", "Proof", "Cogito"], a: 1, e: "Self-reference paradox." },
        { q: "Sound = ?", opts: ["Valid + true premises", "Loud", "Valid only", "True conclusion"], a: 0, e: "Soundness = validity + truth." }
    ],
    'ct-bias': [
        { q: "One shark story → fear sharks > driving.", opts: ["Anchoring", "Availability", "Sunk cost", "Dunning-Kruger"], a: 1, e: "Vivid ≠ common." },
        { q: "Keep investing in doomed project.", opts: ["Loss aversion", "Sunk cost", "Confirmation", "Anchoring"], a: 1, e: "Past cost irrelevant." },
        { q: "Doctor's nutrition opinion?", opts: ["Ad hominem", "Appeal to authority", "False cause", "Straw man"], a: 1, e: "Cross-field authority." },
        { q: "Only read confirming articles?", opts: ["Anchoring", "Confirmation", "Framing", "Base rate"], a: 1, e: "Confirmation bias." }
    ],
    'ct-sci': [
        { q: "Scientific hypothesis must be?", opts: ["Popular", "Falsifiable", "Beautiful", "Convenient"], a: 1, e: "Popper's falsifiability." },
        { q: "p = 0.03 means?", opts: ["Null false", "3% chance null true", "3% chance of data this extreme if null true", "97% alt true"], a: 2, e: "Compatibility, not null probability." },
        { q: "Ice cream ↔ drowning correlation?", opts: ["Ice cream causes drowning", "Reverse causation", "Confounder (heat)", "Coincidence"], a: 2, e: "Classic confounding." },
        { q: "Bayesian update needs?", opts: ["Prior + evidence", "Only evidence", "No assumptions", "Big data"], a: 0, e: "Posterior ∝ likelihood × prior." }
    ],
    'ct-frame': [
        { q: "Inversion works because?", opts: ["Failures easier to enumerate", "Negative", "Munger", "Guarantees success"], a: 0, e: "Clearer failure modes." },
        { q: "First principles = ?", opts: ["Mimic", "Break to fundamentals, reason up", "Analogies", "Best practices"], a: 1, e: "No analogy." },
        { q: "Second-order = ?", opts: ["Cost", "Effect of the effect", "Probability", "Public opinion"], a: 1, e: "'And then what?'" },
        { q: "Occam: prefer hypothesis with?", opts: ["Most assumptions", "Fewest (all else equal)", "Most authority", "Most variables"], a: 1, e: "Simplicity." }
    ],
    'ct-rs': [
        { q: "STRIDE 'E'?", opts: ["Execution", "Elevation of Privilege", "Encryption", "Exfiltration"], a: 1, e: "E = Elevation." },
        { q: "EV = ?", opts: ["Cost", "Outcome × probability", "Risk", "Variance"], a: 1, e: "Σ(o × p)." },
        { q: "Attack tree?", opts: ["FS", "Hierarchical diagram of attack paths", "Network diagram", "Firewall rule"], a: 1, e: "Decomposes attacker goals." },
        { q: "Epistemological humility = ?", opts: ["Modesty", "Track what you don't know & could be wrong about", "Doubling down", "Hedging"], a: 1, e: "Know your limits." }
    ]
};

/* ===== FUNNY COPY ===== */
const COMPLETE_MSGS = [
    "Another brick in the cracked foundation. 🧱",
    "Your future self just high-fived past you.",
    "The compiler respects you. So does the linker.",
    "Plot twist: you actually understood it.",
    "This is the way. Keep stacking.",
    "Heghlu'meH QaQ jajvam. (Today is a good day to learn.)",
    "10x engineer speedrun any% — new PB.",
    "Brain cells: activated. Neurons: doing their thing.",
    "Look at you, actually reading the docs. Elite.",
    "Achievement unlocked: student of the craft.",
    "Oatmeal protocol: keep grinding, results are loading."
];
const PASS_MSGS = ["Test passed. The void nods approvingly. ✓", "Strong. Now go explain it to someone else.", "Brain.exe has stopped crashing.", "The streak grows. The flame grows.", "Seven days from now this will feel obvious."];
const FAIL_MSGS = ["Close. The books are right there, patient and quiet.", "Re-read the section. Answer is hiding.", "Not a fail — a feedback loop. Iterate.", "The flame waits."];
const PERFECT_MSGS = ["PERFECT SCORE. The bits bow before you. 🏆", "100%. Main character confirmed. 🧠✨", "Flawless. The kernel respects you.", "0xFF out of 0xFF. You absolute unit."];
const TIMER_MSGS = ["Grind mode: ON. ⏱", "The clock is ticking. Make it count.", "Focus engaged. Compiler is jealous.", "Time to become cracked. ⏱"];
const STREAK_MILESTONES = { 3: "🔥 3 days. The flame is awake.", 7: "🔥 7 days. One full week. You're cooked.", 14: "🔥 14 days. Habit forming.", 30: "🔥 30 days. You are no longer a tourist.", 50: "🔥 50 days. Statistically addicted.", 100: "🔥 100 days. Hall of cracked.", 365: "🔥 365 days. Legendary." };

/* ===== STATE ===== */
const STORAGE_KEY = 'cracked-roadmap-state';
const KANBAN_KEY = 'cracked-roadmap-kanban';
const BOOK_KEY = 'cracked-roadmap-books';
const WT_KEY = 'cracked-roadmap-worktimer';
const UI_SETTINGS_KEY = 'cracked-roadmap-ui-settings';
const APP_DATA_VERSION = 2;
let state = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
if (!state.done) state.done = {};
if (!state.streak) state.streak = { current: 0, longest: 0, lastDate: null };
if (!state.hours) state.hours = {};
if (!state.completionLog) state.completionLog = {};
if (!state.heatmapCompletions) state.heatmapCompletions = {};
if (!state.pomoHours) state.pomoHours = {};
if (!state.heatmapMode) state.heatmapMode = 'study';
if (!state.booksRead) state.booksRead = {};

let uiSettings = JSON.parse(localStorage.getItem(UI_SETTINGS_KEY) || '{}');
if (!uiSettings.scale) uiSettings.scale = 1;

let kanban = JSON.parse(localStorage.getItem(KANBAN_KEY) || '{"cards":[]}');
if (!kanban.cards) kanban.cards = [];

let books = JSON.parse(localStorage.getItem(BOOK_KEY) || '{}');

let workTimer = JSON.parse(localStorage.getItem(WT_KEY) || 'null') || {
    running: false,
    mode: 'work',
    remainingMs: 25 * 60 * 1000,
    cycles: 0,
    workSecToday: 0,
    workDay: null,
    intervalId: null
};

const APP_TRACKER_KEY = 'cracked-roadmap-app-tracker';
const APP_TRACKER_SAMPLE_MS = 5000;
const APP_TRACKER_DATA_VERSION = 3;
const LEGACY_SAMPLE_APP_NAMES = new Set(['Browser', 'Code Editor', 'Terminal', 'File Manager', 'Reference', 'Music', 'Chat']);
let appTracker = normalizeAppTracker(JSON.parse(localStorage.getItem(APP_TRACKER_KEY) || '{}'));
let appTrackerSampleTimer = null;
let appTrackerSaveTimer = null;
let appDataSaveTimer = null;
let appDataFilePath = '';
let appDataBackendAvailable = true;

function saveAppTracker() {
    localStorage.setItem(APP_TRACKER_KEY, JSON.stringify(appTracker));
    scheduleAppDataFileSave();
}

function clampUiScale(scale) {
    const parsed = Number(scale);
    if (!Number.isFinite(parsed)) return 1;
    return Math.min(1.25, Math.max(0.8, parsed));
}

function saveUiSettings() {
    localStorage.setItem(UI_SETTINGS_KEY, JSON.stringify(uiSettings));
    scheduleAppDataFileSave();
}

function applyUiScale(scale) {
    uiSettings.scale = clampUiScale(scale);
    document.documentElement.style.setProperty('--ui-scale', String(uiSettings.scale));

    const slider = document.getElementById('ui-scale');
    const output = document.getElementById('ui-scale-value');
    const percent = Math.round(uiSettings.scale * 100);
    if (slider) slider.value = String(percent);
    if (output) {
        output.value = `${percent}%`;
        output.textContent = `${percent}%`;
    }
}

function setupUiSettings() {
    applyUiScale(uiSettings.scale);

    const slider = document.getElementById('ui-scale');
    if (slider) {
        slider.addEventListener('input', () => {
            applyUiScale(Number(slider.value) / 100);
            saveUiSettings();
        });
    }

    document.querySelectorAll('[data-scale-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
            applyUiScale(Number(btn.dataset.scalePreset) / 100);
            saveUiSettings();
        });
    });

    setupStartupToggle();
}

async function setupStartupToggle() {
    const toggle = document.getElementById('startup-toggle');
    const status = document.getElementById('startup-status');
    if (!toggle || !status) return;

    const setStatus = (message) => {
        status.textContent = message;
    };

    try {
        toggle.disabled = true;
        const enabled = await invoke('get_launch_on_startup');
        toggle.checked = !!enabled;
        setStatus(enabled ? 'Enabled' : 'Disabled');
        toggle.disabled = false;
    } catch (error) {
        toggle.disabled = true;
        setStatus('Desktop app only');
        return;
    }

    toggle.addEventListener('change', async () => {
        const enabled = toggle.checked;
        toggle.disabled = true;
        setStatus(enabled ? 'Enabling...' : 'Disabling...');
        try {
            await invoke('set_launch_on_startup', { enabled });
            setStatus(enabled ? 'Enabled' : 'Disabled');
            showToast(enabled ? 'Launch on startup enabled.' : 'Launch on startup disabled.');
        } catch (error) {
            toggle.checked = !enabled;
            setStatus('Could not update');
            showToast('Startup setting failed: ' + error);
        } finally {
            toggle.disabled = false;
        }
    });
}
function buildFullBackup() {
    return {
        version: APP_DATA_VERSION,
        savedAt: new Date().toISOString(),
        exportedAt: new Date().toISOString(),
        state,
        kanban,
        books,
        workTimer: {
            running: false,
            mode: workTimer.mode,
            remainingMs: workTimer.remainingMs,
            cycles: workTimer.cycles,
            workSecToday: workTimer.workSecToday,
            workDay: workTimer.workDay
        },
        uiSettings,
        appTracker
    };
}

function cacheAllDataLocally() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    localStorage.setItem(KANBAN_KEY, JSON.stringify(kanban));
    localStorage.setItem(BOOK_KEY, JSON.stringify(books));
    localStorage.setItem(WT_KEY, JSON.stringify(workTimer));
    localStorage.setItem(UI_SETTINGS_KEY, JSON.stringify(uiSettings));
    localStorage.setItem(APP_TRACKER_KEY, JSON.stringify(appTracker));
}

async function persistAppDataFileNow() {
    if (!appDataBackendAvailable) return false;
    try {
        await invoke('save_app_data', { payload: JSON.stringify(buildFullBackup(), null, 2) });
        if (!appDataFilePath) appDataFilePath = await invoke('get_app_data_file_path');
        return true;
    } catch (error) {
        appDataBackendAvailable = false;
        console.warn('Unified app data file save unavailable:', error);
        return false;
    }
}

function scheduleAppDataFileSave() {
    if (appDataSaveTimer) clearTimeout(appDataSaveTimer);
    appDataSaveTimer = setTimeout(persistAppDataFileNow, 300);
}

function downloadBackupJson(backup) {
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cracked-roadmap-backup-${todayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

function applyBackupData(backup) {
    if (!backup || typeof backup !== 'object') throw new Error('Invalid backup file.');

    state = backup.state && typeof backup.state === 'object' ? backup.state : state;
    kanban = backup.kanban && typeof backup.kanban === 'object' ? backup.kanban : kanban;
    books = backup.books && typeof backup.books === 'object' ? backup.books : books;
    uiSettings = backup.uiSettings && typeof backup.uiSettings === 'object' ? backup.uiSettings : uiSettings;
    workTimer = backup.workTimer && typeof backup.workTimer === 'object' ? { ...workTimer, ...backup.workTimer, running: false, intervalId: null } : workTimer;
    appTracker = normalizeAppTracker(backup.appTracker || backup.app_tracker || appTracker);

    if (!state.done) state.done = {};
    if (!state.streak) state.streak = { current: 0, longest: 0, lastDate: null };
    if (!state.hours) state.hours = {};
    if (!state.completionLog) state.completionLog = {};
    if (!state.heatmapCompletions) state.heatmapCompletions = {};
    if (!state.pomoHours) state.pomoHours = {};
    if (!state.heatmapMode) state.heatmapMode = 'study';
    if (!state.booksRead) state.booksRead = {};
    if (!kanban.cards) kanban.cards = [];
    if (!uiSettings.scale) uiSettings.scale = 1;

    cacheAllDataLocally();
}

function refreshAllViews() {
    document.querySelectorAll('.book, .book-check').forEach(bookEl => {
        delete bookEl.dataset.trackerInit;
        const btn = bookEl.querySelector('.book-track-btn');
        const tracker = bookEl.querySelector('.book-tracker');
        if (btn) btn.remove();
        if (tracker) tracker.remove();
    });
    applyUiScale(uiSettings.scale || 1);
    applyState();
    setupTopicProgress();
    updateProgress();
    updateStreak();
    renderGrid();
    updateStats();
    updatePomoCard();
    updateTimerDisplay();
    renderKanban();
    setupBookTrackers();
    renderWt();
    updateAppRangeButtons();
    renderAppTracker();
}

async function exportAllData() {
    const backup = buildFullBackup();
    cacheAllDataLocally();
    const savedToFile = await persistAppDataFileNow();
    downloadBackupJson(backup);
    showToast(savedToFile && appDataFilePath
        ? `Exported and autosaved to ${appDataFilePath}`
        : 'Exported JSON download. Desktop data file is unavailable in this runtime.');
}

async function importAllDataPayload(payload) {
    const backup = JSON.parse(String(payload || '{}'));
    applyBackupData(backup);
    await persistAppDataFileNow();
    refreshAllViews();
    showToast(appDataFilePath ? `Backup imported into ${appDataFilePath}` : 'Backup imported.');
}

async function importAllDataFile(file) {
    const reader = new FileReader();
    reader.addEventListener('load', async () => {
        try {
            await importAllDataPayload(reader.result);
        } catch (error) {
            console.error('Failed to import backup:', error);
            showToast('Import failed. Pick a valid roadmap backup JSON.');
        }
    });
    reader.readAsText(file);
}

async function importAllDataFromDefaultFile(importInput) {
    if (!appDataBackendAvailable) {
        if (importInput) importInput.click();
        return;
    }
    try {
        const payload = await invoke('load_app_data');
        if (!payload) {
            if (importInput) importInput.click();
            else showToast('No saved app data file exists yet.');
            return;
        }
        await importAllDataPayload(payload);
    } catch (error) {
        console.warn('Default app data import unavailable:', error);
        if (importInput) importInput.click();
    }
}

function setupBackupControls() {
    const exportBtn = document.getElementById('export-all-btn');
    const importBtn = document.getElementById('import-all-btn');
    const importInput = document.getElementById('import-all-input');
    if (exportBtn) exportBtn.addEventListener('click', exportAllData);
    if (importBtn) importBtn.addEventListener('click', () => importAllDataFromDefaultFile(importInput));
    if (importInput) {
        importInput.addEventListener('change', e => {
            const file = e.target.files && e.target.files[0];
            if (file) importAllDataFile(file);
            e.target.value = '';
        });
    }
}

function normalizeAppTracker(data) {
    const normalized = data && typeof data === 'object' ? data : {};
    const incomingVersion = Number(normalized.version) || 1;
    normalized.history = normalized.history && typeof normalized.history === 'object' ? normalized.history : {};
    normalized.currentApps = Array.isArray(normalized.currentApps) ? normalized.currentApps : [];

    const legacyEntries = Object.values(normalized.history).flatMap(entries => Array.isArray(entries) ? entries : []);
    const looksLikeLegacySample = incomingVersion < 2
        && legacyEntries.length > 0
        && legacyEntries.every(entry => entry && LEGACY_SAMPLE_APP_NAMES.has(entry.name) && !entry.path)
        && normalized.currentApps.every(app => app && app.path === 'Sample data');
    if (looksLikeLegacySample || incomingVersion < APP_TRACKER_DATA_VERSION) {
        normalized.history = {};
        normalized.currentApps = [];
        normalized.lastSampleAt = null;
    }

    normalized.version = APP_TRACKER_DATA_VERSION;
    normalized.activeRange = [7, 30].includes(Number(normalized.activeRange)) ? Number(normalized.activeRange) : 7;
    normalized.lastSampleAt = Number(normalized.lastSampleAt) || null;
    normalized.startedAt = normalized.startedAt || new Date().toISOString();

    Object.entries(normalized.history).forEach(([day, entries]) => {
        normalized.history[day] = Array.isArray(entries)
            ? entries
                .filter(entry => entry && entry.name)
                .map(entry => ({
                    name: String(entry.name),
                    path: entry.path ? String(entry.path) : '',
                    seconds: Math.max(0, Number(entry.seconds ?? (Number(entry.minutes) || 0) * 60) || 0),
                    lastSeen: entry.lastSeen || null
                }))
            : [];
    });

    return normalized;
}

function updateAppRangeButtons() {
    document.querySelectorAll('[data-app-range]').forEach(btn => {
        const range = Number(btn.dataset.appRange);
        btn.classList.toggle('active', range === appTracker.activeRange);
    });
}

function getAppLabel(name) {
    return name.replace(/\.(exe|app)$/i, '').trim();
}

function getAppAvatarLabel(name) {
    const label = getAppLabel(name);
    return label.split(/\s+/).slice(0, 2).map(part => part[0].toUpperCase()).join('');
}

function formatMinutes(minutes) {
    const safeMinutes = Math.max(0, Math.round(minutes));
    const h = Math.floor(safeMinutes / 60);
    const m = safeMinutes % 60;
    return h ? `${h}h ${m}m` : `${m}m`;
}

function formatSeconds(seconds) {
    return formatMinutes(seconds / 60);
}

function todayKey(date = new Date()) {
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
}

function appIdentity(app) {
    const name = String(app.name || '').trim();
    const path = String(app.path || '').trim();
    return `${name.toLowerCase()}|${path.toLowerCase()}`;
}

function getEntryMinutes(entry) {
    return (Number(entry.seconds) || 0) / 60;
}

function collectAppUsage(days) {
    const todayDate = new Date();
    const totalsByDay = [];
    const totalsByApp = {};
    let totalMinutes = 0;
    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(todayDate);
        d.setDate(d.getDate() - i);
        const ds = todayKey(d);
        const items = appTracker.history[ds] || [];
        const dayTotal = items.reduce((sum, app) => {
            const minutes = getEntryMinutes(app);
            totalsByApp[app.name] = (totalsByApp[app.name] || 0) + minutes;
            return sum + minutes;
        }, 0);
        totalsByDay.push(dayTotal);
        totalMinutes += dayTotal;
    }
    return { totalsByDay, totalsByApp, totalMinutes };
}

function buildAppTrackerDateLabels(days) {
    const labels = [];
    const todayDate = new Date();
    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(todayDate);
        d.setDate(d.getDate() - i);
        labels.push(d.getDate());
    }
    return labels;
}

function buildAppTrackerDateKeys(days) {
    const keys = [];
    const todayDate = new Date();
    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(todayDate);
        d.setDate(d.getDate() - i);
        keys.push(todayKey(d));
    }
    return keys;
}

function setAppTrackerStatus(message) {
    const el = document.getElementById('app-tracker-status');
    if (el) el.innerHTML = message;
}

function renderAppTracker() {
    const days = appTracker.activeRange;
    const { totalsByDay, totalsByApp, totalMinutes } = collectAppUsage(days);
    const weekTotal = collectAppUsage(7).totalMinutes;
    const monthTotal = collectAppUsage(30).totalMinutes;
    const appsSorted = Object.entries(totalsByApp)
        .map(([name, minutes]) => ({ name, minutes }))
        .sort((a, b) => b.minutes - a.minutes);

    document.getElementById('apps-total-week').textContent = formatMinutes(weekTotal);
    document.getElementById('apps-total-month').textContent = formatMinutes(monthTotal);
    document.getElementById('apps-top-name').textContent = appsSorted.length ? appsSorted[0].name : '—';
    document.getElementById('apps-active-count').textContent = appsSorted.length;

    const chart = document.getElementById('apps-chart');
    chart.innerHTML = '';
    const nonZeroTotals = totalsByDay.filter(minutes => minutes > 0);
    const maxMinutes = nonZeroTotals.length ? Math.max(...nonZeroTotals) : 1;
    const labels = buildAppTrackerDateLabels(days);
    const dateKeys = buildAppTrackerDateKeys(days);
    totalsByDay.forEach((minutes, idx) => {
        const height = minutes > 0 ? Math.max(10, Math.round((minutes / maxMinutes) * 100)) : 0;
        const dateKey = dateKeys[idx];
        const dayApps = (appTracker.history[dateKey] || [])
            .map(app => ({ ...app, minutes: getEntryMinutes(app) }))
            .filter(app => app.minutes > 0)
            .sort((a, b) => b.minutes - a.minutes);
        const bar = document.createElement('div');
        bar.className = minutes > 0 ? 'chart-bar has-value' : 'chart-bar';
        bar.dataset.date = dateKey;
        bar.dataset.minutes = String(minutes);
        bar.dataset.rangeShare = totalMinutes ? String(Math.round((minutes / totalMinutes) * 100)) : '0';
        bar.dataset.appCount = String(dayApps.length);
        bar.dataset.topApps = JSON.stringify(dayApps.slice(0, 3).map(app => ({
            name: app.name,
            minutes: app.minutes
        })));
        bar.title = `${formatMinutes(minutes)} on ${dateKey}`;
        bar.addEventListener('mouseenter', e => showAppChartTip(e, bar));
        bar.addEventListener('mousemove', moveTip);
        bar.addEventListener('mouseleave', hideTip);
        bar.innerHTML = `${minutes > 0 ? `<div style="height:${height}%"></div>` : ''}<span>${labels[idx]}</span>`;
        chart.appendChild(bar);
    });

    const tableBody = document.getElementById('apps-table-body');
    tableBody.innerHTML = '';
    if (appsSorted.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = '<td colspan="3">No app time tracked yet. Keep the app open; it samples every 5 seconds.</td>';
        tableBody.appendChild(tr);
    }
    appsSorted.slice(0, 24).forEach(app => {
        const pct = totalMinutes ? Math.round((app.minutes / totalMinutes) * 100) : 0;
        const maxAppMinutes = appsSorted.length ? appsSorted[0].minutes : 1;
        const relativePct = maxAppMinutes ? Math.max(3, Math.round((app.minutes / maxAppMinutes) * 100)) : 0;
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div class="app-chip">
                    <div class="app-avatar">${getAppAvatarLabel(app.name)}</div>
                    <div class="app-name"><span>${app.name}</span></div>
                </div>
            </td>
            <td class="usage-cell">${formatMinutes(app.minutes)}<div class="usage-bar"><div style="width:${relativePct}%"></div></div></td>
            <td>${pct}%</td>
        `;
        tableBody.appendChild(tr);
    });

    const currentAppsEl = document.getElementById('current-apps');
    currentAppsEl.innerHTML = '';
    if (appTracker.currentApps.length === 0) {
        const msg = document.createElement('div');
        msg.className = 'current-app';
        msg.textContent = 'No focused app sampled yet.';
        currentAppsEl.appendChild(msg);
    } else {
        appTracker.currentApps.slice(0, 20).forEach(app => {
            const item = document.createElement('div');
            item.className = 'current-app';
            item.innerHTML = `
                <div class="avatar">${getAppAvatarLabel(app.name)}</div>
                <div class="meta"><div class="name">${getAppLabel(app.name)}</div><div class="path">${app.path || 'No path available'}</div></div>
            `;
            currentAppsEl.appendChild(item);
        });
    }
}

async function persistAppTrackerFile() {
    const saved = await persistAppDataFileNow();
    if (!saved) setAppTrackerStatus('Tracking in localStorage. JSON file save is unavailable in this runtime.');
}

function scheduleAppTrackerFileSave() {
    if (appTrackerSaveTimer) clearTimeout(appTrackerSaveTimer);
    appTrackerSaveTimer = setTimeout(persistAppTrackerFile, 300);
}

async function hydrateAppTrackerFromFile() {
    try {
        const payload = await invoke('load_app_data');
        if (payload) {
            applyBackupData(JSON.parse(payload));
        } else {
            const legacyPayload = await invoke('load_app_tracker_data');
            if (legacyPayload) {
                appTracker = normalizeAppTracker(JSON.parse(legacyPayload));
                localStorage.setItem(APP_TRACKER_KEY, JSON.stringify(appTracker));
                scheduleAppDataFileSave();
            }
        }
        appDataFilePath = await invoke('get_app_data_file_path');
    } catch (error) {
        appDataBackendAvailable = false;
        console.warn('App data file load unavailable:', error);
    }
}

function applyAppSample(apps, sampledAt = Date.now()) {
    const normalizedApps = Array.isArray(apps)
        ? apps.filter(app => app && app.name).map(app => ({ name: String(app.name), path: String(app.path || '') }))
        : [];
    const seen = new Set();
    const uniqueApps = normalizedApps.filter(app => {
        const id = appIdentity(app);
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
    });

    const previousSampleAt = Number(appTracker.lastSampleAt) || null;
    const elapsedSeconds = previousSampleAt
        ? Math.min(30, Math.max(1, (sampledAt - previousSampleAt) / 1000))
        : APP_TRACKER_SAMPLE_MS / 1000;
    const day = todayKey(new Date(sampledAt));
    const entries = Array.isArray(appTracker.history[day]) ? appTracker.history[day] : [];
    const byId = new Map(entries.map(entry => [appIdentity(entry), entry]));

    uniqueApps.forEach(app => {
        const id = appIdentity(app);
        const entry = byId.get(id) || { name: app.name, path: app.path, seconds: 0, lastSeen: null };
        entry.name = app.name;
        entry.path = app.path;
        entry.seconds = Math.max(0, Number(entry.seconds) || 0) + elapsedSeconds;
        entry.lastSeen = new Date(sampledAt).toISOString();
        byId.set(id, entry);
    });

    appTracker.history[day] = Array.from(byId.values()).sort((a, b) => b.seconds - a.seconds);
    appTracker.currentApps = uniqueApps;
    appTracker.lastSampleAt = sampledAt;
    saveAppTracker();
    renderAppTracker();

    const statusPath = appDataFilePath ? ` Saving to <strong>${appDataFilePath}</strong>.` : '';
    const focusedLabel = uniqueApps.length ? getAppLabel(uniqueApps[0].name) : 'none';
    setAppTrackerStatus(`Focused app: <strong>${focusedLabel}</strong>. Next sample in <strong>5 seconds</strong>.${statusPath}`);
}

async function sampleRunningApps() {
    try {
        const focusedApp = await invoke('get_focused_app');
        applyAppSample(focusedApp ? [focusedApp] : []);
    } catch (error) {
        console.error('Failed to sample focused app:', error);
        setAppTrackerStatus('Unable to sample the focused app. In the browser, run the Tauri app to access foreground-window data.');
    }
}

function setupAppTrackerControls() {
    document.querySelectorAll('[data-app-range]').forEach(btn => {
        btn.addEventListener('click', () => {
            appTracker.activeRange = Number(btn.dataset.appRange);
            saveAppTracker();
            updateAppRangeButtons();
            renderAppTracker();
        });
    });
    document.getElementById('refresh-apps-btn').addEventListener('click', sampleRunningApps);
    updateAppRangeButtons();
}

async function bootAppTracker() {
    setupAppTrackerControls();
    updateAppRangeButtons();
    renderAppTracker();
    await sampleRunningApps();
    if (appTrackerSampleTimer) clearInterval(appTrackerSampleTimer);
    appTrackerSampleTimer = setInterval(sampleRunningApps, APP_TRACKER_SAMPLE_MS);
}
function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    scheduleAppDataFileSave();
    updateProgress();
    updateStreak();
    renderGrid();
    updateStats();
    updatePomoCard();
    updateTimerDisplay();
}
function saveKanban() {
    localStorage.setItem(KANBAN_KEY, JSON.stringify(kanban));
    scheduleAppDataFileSave();
}

function completeKanbanCard(card, prevStatus) {
    if (card.status === 'done' && prevStatus !== 'done') {
        card.completedAt = new Date().toISOString().slice(0, 10);
        const streakInfo = bumpStreak(); save();
        fireConfetti();
        showToast('Card complete - ' + (streakInfo.current > 1 ? streakInfo.current + ' day streak - ' : '') + COMPLETE_MSGS[Math.floor(Math.random() * COMPLETE_MSGS.length)]);
    } else if (card.status !== 'done' && prevStatus === 'done') {
        card.completedAt = null;
    }
}

function moveKanbanCardToStatus(id, status) {
    const card = kanban.cards.find(x => x.id === id);
    if (!card || !status || card.status === status) return false;
    const prevStatus = card.status;
    card.status = status;
    completeKanbanCard(card, prevStatus);
    saveKanban();
    renderKanban();
    return true;
}

function today() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function daysBetween(a, b) {
    return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
}
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

/* ===== STREAK ===== */
function updateStreak() {
    const t = today();
    const s = state.streak;
    document.getElementById('streak-num').textContent = s.current;
    document.getElementById('streak-longest').textContent = 'best: ' + s.longest;
    const flame = document.getElementById('flame');
    const todayEl = document.getElementById('streak-today');
    if (s.lastDate === t) {
        todayEl.innerHTML = '<span class="today-dot"></span>today';
        flame.classList.add('pulse');
    } else {
        const diff = s.lastDate ? daysBetween(s.lastDate, t) : null;
        flame.classList.remove('pulse');
        if (diff === null) todayEl.innerHTML = '· not started';
        else if (diff === 1) todayEl.innerHTML = '· check in today';
        else todayEl.innerHTML = '· restart today';
    }
}
function bumpStreak() {
    const t = today();
    const s = state.streak;
    if (s.lastDate === t) return { newMilestone: false, current: s.current };
    let newStreak;
    if (!s.lastDate) newStreak = 1;
    else {
        const diff = daysBetween(s.lastDate, t);
        if (diff === 1) newStreak = s.current + 1;
        else if (diff > 1) newStreak = 1;
        else newStreak = s.current;
    }
    s.current = newStreak;
    s.longest = Math.max(s.longest, newStreak);
    s.lastDate = t;
    return { newMilestone: !!STREAK_MILESTONES[newStreak], milestoneMsg: STREAK_MILESTONES[newStreak], current: newStreak };
}

/* ===== PROGRESS ===== */
function updateProgress() {
    const done = Object.keys(state.done).filter(k => state.done[k]).length;
    const total = document.querySelectorAll('[data-id]').length;
    const readBooks = Object.values(state.booksRead || {}).filter(Boolean).length;
    const totalBooks = document.querySelectorAll('.book-check').length;
    const overallDone = done + readBooks;
    const overallTotal = total + totalBooks;
    const pct = overallTotal > 0 ? (overallDone / overallTotal * 100) : 0;
    document.getElementById('overall-bar').style.width = pct + '%';
    document.getElementById('overall-stats').textContent =
        done + ' / ' + total + ' topics · ' + readBooks + ' / ' + totalBooks + ' books';
}

/* ===== TIMER ===== */
let timerState = { running: false, startedAt: null };
function updateTimerDisplay() {
    const t = today();
    const baseHours = state.hours[t] || 0;
    let totalHours = baseHours;
    if (timerState.running && timerState.startedAt) {
        totalHours += (Date.now() - timerState.startedAt) / 3600000;
    }
    const totalSec = Math.floor(totalHours * 3600);
    const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
    const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const s = String(totalSec % 60).padStart(2, '0');
    document.getElementById('timer-display').textContent = h + ':' + m + ':' + s;
}
function toggleTimer() {
    const btn = document.getElementById('timer-btn');
    if (timerState.running) {
        const t = today();
        const elapsed = (Date.now() - timerState.startedAt) / 3600000;
        state.hours[t] = (state.hours[t] || 0) + elapsed;
        save();
        timerState.running = false;
        timerState.startedAt = null;
        btn.textContent = '▶ Start';
        btn.classList.remove('running');
        showToast('Timer paused. Logged ' + (elapsed * 60).toFixed(1) + ' min.');
    } else {
        timerState.running = true;
        timerState.startedAt = Date.now();
        btn.textContent = '⏸ Pause';
        btn.classList.add('running');
        showToast(TIMER_MSGS[Math.floor(Math.random() * TIMER_MSGS.length)]);
        timerLoop();
    }
}
function resetTimerToday() {
    if (!confirm("Reset today's timer to 0?")) return;
    const t = today();
    state.hours[t] = 0;
    timerState.startedAt = timerState.running ? Date.now() : null;
    save();
    showToast('Timer reset.');
}
let timerLoopRunning = false;
function timerLoop() {
    if (timerLoopRunning) return;
    timerLoopRunning = true;
    function step() {
        updateTimerDisplay();
        if (timerState.running) requestAnimationFrame(step);
        else timerLoopRunning = false;
    }
    step();
}

function effectiveHours(ds) {
    let h = state.hours[ds] || 0;
    if (ds === today() && timerState.running && timerState.startedAt) {
        h += (Date.now() - timerState.startedAt) / 3600000;
    }
    return h;
}
function effectivePomoHours(ds) {
    let h = state.pomoHours[ds] || 0;
    if (ds === today() && workTimer.running && workTimer.mode === 'work') {
        const elapsedMs = WT_WORK_MS - workTimer.remainingMs;
        h += elapsedMs / 3600000;
    }
    return h;
}

/* ===== ACTIVITY GRID ===== */
function levelFromHours(h) {
    let lvl = 0;
    if (h > 0) lvl = 1;
    if (h >= 0.5) lvl = 2;
    if (h >= 1) lvl = 3;
    if (h >= 2) lvl = 4;
    return lvl;
}

function renderGrid() {
    const grid = document.getElementById('activity-grid');
    grid.innerHTML = '';
    const todayDate = new Date();
    const endDate = new Date(todayDate);
    const startDate = new Date(todayDate);
    startDate.setDate(startDate.getDate() - 52 * 7);
    const startDay = startDate.getDay();
    startDate.setDate(startDate.getDate() - startDay);

    const todayStr = today();
    const mode = state.heatmapMode || 'study';
    const cells = [];
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        const ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        const studyH = effectiveHours(ds);
        const pomoH = effectivePomoHours(ds);
        const cell = document.createElement('div');
        cell.className = 'activity-cell' + (ds === todayStr ? ' today' : '');
        cell.dataset.date = ds;
        cell.dataset.studyHours = studyH;
        cell.dataset.pomoHours = pomoH;
        cell.style.background = '';
        cell.style.borderColor = '';

        if (mode === 'study') {
            const lvl = levelFromHours(studyH);
            if (lvl) cell.classList.add('lvl-' + lvl);
        } else if (mode === 'pomo') {
            const lvl = levelFromHours(pomoH);
            if (lvl) cell.classList.add('lvl-p' + lvl);
        } else {
            const lvlS = levelFromHours(studyH);
            const lvlP = levelFromHours(pomoH);
            const studyColors = ['#1a1815', '#3d342a', '#5e4a35', '#8a6a48', '#c9a96e'];
            const pomoColors = ['#1a1815', '#2a3a2d', '#3e5a44', '#5a8060', '#7fb069'];
            const cS = studyColors[lvlS];
            const cP = pomoColors[lvlP];
            if (lvlS || lvlP) {
                cell.style.background =
                    'linear-gradient(45deg, ' + cP + ' 49.9%, transparent 50%),' +
                    'linear-gradient(45deg, transparent 50%, ' + cS + ' 50.1%)';
                cell.style.borderColor = 'transparent';
            }
        }

        const completedTopics = (state.completionLog[ds] || []).length;
        const completedCards = kanban.cards.filter(c => c.status === 'done' && c.completedAt && c.completedAt.startsWith(ds)).length;
        const completedSubs = (state.subCompletionLog && state.subCompletionLog[ds]) || 0;
        const bookPages = (state.bookLog && state.bookLog[ds]) || 0;
        const totalCompletions = completedTopics + completedCards + completedSubs + (bookPages > 0 ? 1 : 0);
        if (totalCompletions > 0) cell.classList.add('has-completions');
        cells.push(cell);
    }
    cells.forEach(c => grid.appendChild(c));

    grid.querySelectorAll('.activity-cell').forEach(cell => {
        cell.addEventListener('mouseenter', e => showTip(e, cell));
        cell.addEventListener('mousemove', e => moveTip(e));
        cell.addEventListener('mouseleave', hideTip);
        cell.addEventListener('click', () => editCell(cell));
    });

    const legend = document.getElementById('grid-legend');
    if (legend) {
        const usePomo = (mode === 'pomo');
        const swatches = [
            ['var(--bg)', '1px solid var(--border)'],
            [usePomo ? '#2a3a2d' : '#3d342a', ''],
            [usePomo ? '#3e5a44' : '#5e4a35', ''],
            [usePomo ? '#5a8060' : '#8a6a48', ''],
            [usePomo ? '#7fb069' : '#c9a96e', '']
        ];
        const sw = legend.querySelectorAll('.sw');
        sw.forEach((s, i) => {
            if (i === 0) {
                s.style.background = swatches[0][0];
                s.style.border = swatches[0][1];
                s.style.backgroundImage = 'none';
            } else if (i <= 4) {
                s.style.background = swatches[i][0];
                s.style.border = 'none';
                s.style.backgroundImage = 'none';
            } else if (i === 5) {
                if (mode === 'both') {
                    s.style.background =
                        'linear-gradient(45deg, #2a3a2d 49.9%, transparent 50%),' +
                        'linear-gradient(45deg, transparent 50%, #3d342a 50.1%)';
                } else {
                    s.style.background = usePomo ? '#2a3a2d' : '#3d342a';
                }
            }
        });
    }
}

function showTip(e, cell) {
    const tip = document.getElementById('tip-box');
    const ds = cell.dataset.date;
    const sH = parseFloat(cell.dataset.studyHours || 0);
    const pH = parseFloat(cell.dataset.pomoHours || 0);
    const d = new Date(ds + 'T00:00:00');
    const formatted = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    let hrs;
    const mode = state.heatmapMode || 'study';
    if (mode === 'pomo') {
        hrs = pH === 0 ? 'No pomodoro time' : pH.toFixed(2) + ' hours of pomodoro';
    } else if (mode === 'both') {
        hrs = 'Study: ' + sH.toFixed(2) + 'h · Pomodoro: ' + pH.toFixed(2) + 'h';
    } else {
        hrs = sH === 0 ? 'No hours' : sH.toFixed(2) + ' hours';
    }

    let completedHTML = '';
    if (state.completionLog[ds] && state.completionLog[ds].length) {
        completedHTML += '<span class="tip-completed">✓ Topics: ' +
            state.completionLog[ds].map(id => escapeHtml(id.replace(/-/g, ' '))).join(', ') + '</span>';
    }
    const dayCards = kanban.cards.filter(c => c.status === 'done' && c.completedAt && c.completedAt.startsWith(ds));
    if (dayCards.length) {
        completedHTML += '<span class="tip-completed">✓ Cards: ' +
            dayCards.map(c => escapeHtml(c.title)).join(', ') + '</span>';
    }
    if (state.subCompletionLog && state.subCompletionLog[ds]) {
        completedHTML += '<span class="tip-completed">✓ ' + state.subCompletionLog[ds] + ' subtask(s)</span>';
    }
    if (state.bookLog && state.bookLog[ds]) {
        completedHTML += '<span class="tip-completed">📖 ' + state.bookLog[ds] + ' pages read</span>';
    }

    tip.innerHTML = '<strong>' + formatted + '</strong><br>' + hrs + (ds === today() ? ' · today' : '') + completedHTML;
    tip.style.display = 'block';
    moveTip(e);
}

function showAppChartTip(e, bar) {
    const tip = document.getElementById('tip-box');
    const ds = bar.dataset.date;
    const minutes = Number(bar.dataset.minutes) || 0;
    const rangeShare = Number(bar.dataset.rangeShare) || 0;
    const appCount = Number(bar.dataset.appCount) || 0;
    const d = new Date(ds + 'T00:00:00');
    const formatted = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    let topApps = [];
    try {
        topApps = JSON.parse(bar.dataset.topApps || '[]');
    } catch (error) {
        topApps = [];
    }

    const topAppsHtml = topApps.length
        ? topApps.map((app, index) =>
            `<span class="tip-app-row"><em>${index + 1}.</em> ${escapeHtml(getAppLabel(app.name))}<b>${formatMinutes(app.minutes)}</b></span>`
        ).join('')
        : '<span class="tip-muted">No focused apps tracked for this day.</span>';

    tip.innerHTML = `
        <strong>${formatted}</strong>
        <span class="tip-line">${minutes > 0 ? formatMinutes(minutes) : 'No tracked app time'}${ds === today() ? ' · today' : ''}</span>
        <span class="tip-line">${rangeShare}% of this ${appTracker.activeRange}-day view · ${appCount} app${appCount === 1 ? '' : 's'}</span>
        <span class="tip-heading">Top apps</span>
        ${topAppsHtml}
    `;
    tip.style.display = 'block';
    moveTip(e);
}

function moveTip(e) {
    const tip = document.getElementById('tip-box');
    const x = e.clientX + 14;
    const y = e.clientY + 14;
    const rect = tip.getBoundingClientRect();
    tip.style.left = Math.min(x, window.innerWidth - rect.width - 20) + 'px';
    tip.style.top = Math.min(y, window.innerHeight - rect.height - 20) + 'px';
}
function hideTip() {
    document.getElementById('tip-box').style.display = 'none';
}
function editCell(cell) {
    const ds = cell.dataset.date;
    const mode = state.heatmapMode || 'study';
    const isPomoMode = mode === 'pomo';
    const target = isPomoMode ? state.pomoHours : state.hours;
    const label = isPomoMode ? 'Pomodoro hours' : 'Hours studied';
    const cur = target[ds] || 0;
    const input = prompt(label + ' on ' + ds + ':', cur.toFixed(2));
    if (input === null) return;
    const val = parseFloat(input);
    if (isNaN(val) || val < 0) { alert('Enter a non-negative number.'); return; }
    target[ds] = val;
    save();
    showToast('Set ' + ds + ' ' + (isPomoMode ? 'pomodoro' : 'study') + ' → ' + val.toFixed(2) + 'h');
}

function updateStats() {
    const t = today();
    const mode = state.heatmapMode || 'study';
    const labels = {
        study: ['study', state.hours, effectiveHours],
        pomo: ['pomodoro', state.pomoHours, effectivePomoHours]
    };
    const [label, src, liveFn] = labels[mode] || labels.study;
    const total = Object.values(src).reduce((a, b) => a + b, 0);
    let todayH = liveFn(t);
    document.getElementById('stat-today').textContent = todayH.toFixed(1) + 'h';
    document.getElementById('stat-week').textContent = sumRangeMode(7, liveFn).toFixed(1) + 'h';
    document.getElementById('stat-month').textContent = sumRangeMode(30, liveFn).toFixed(1) + 'h';
    document.getElementById('stat-total').textContent = total.toFixed(1) + 'h';
    document.querySelectorAll('[data-stat-label]').forEach(el => {
        el.textContent = label + ' · ' + el.dataset.statLabel;
    });
    let pomoH = effectivePomoHours(t);
    const cycles = Math.floor(pomoH / (WT_WORK_MS / 3600000));
    document.getElementById('stat-today-work').textContent = pomoH.toFixed(1) + 'h';
    document.getElementById('stat-today-pomo').textContent = cycles;
}
function sumRange(days) {
    let sum = 0;
    const now = new Date();
    for (let i = 0; i < days; i++) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        sum += state.hours[ds] || 0;
    }
    return sum;
}
function sumRangeMode(days, liveFn) {
    let sum = 0;
    const now = new Date();
    for (let i = 0; i < days; i++) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        sum += liveFn(ds);
    }
    return sum;
}

function fmtHm(h) {
    const totalMin = Math.floor(h * 60);
    const hh = Math.floor(totalMin / 60);
    const mm = totalMin % 60;
    return hh + 'h ' + mm + 'm';
}
function updatePomoCard() {
    const t = today();
    const storedH = state.pomoHours[t] || 0;
    let liveH = 0;
    if (workTimer.running && workTimer.mode === 'work' && workTimer.workDay === t) {
        liveH = (WT_WORK_MS - workTimer.remainingMs) / 3600000;
    }
    const totalH = storedH + liveH;
    const cycles = Math.floor(totalH / (WT_WORK_MS / 3600000));
    document.getElementById('pomo-cycles').textContent = cycles;
    document.getElementById('pomo-cycles-num').textContent = cycles;
    document.getElementById('pomo-work-time').textContent = fmtHm(totalH);
    document.getElementById('pomo-study-time').textContent = fmtHm(effectiveHours(t));
}

function applyState() {
    document.querySelectorAll('[data-id]').forEach(el => {
        const id = el.dataset.id;
        if (state.done[id]) {
            el.classList.add('done');
            const btn = el.querySelector('[data-action="complete"]');
            if (btn) {
                btn.textContent = '✓ Completed';
                btn.classList.add('done');
            }
        }
    });
}

function setupTopicProgress() {
    document.querySelectorAll('.topic[data-id]').forEach(topic => {
        if (topic.dataset.progressInit) return;
        topic.dataset.progressInit = '1';
        const head = topic.querySelector('.topic-head');
        if (!head) return;
        const prog = document.createElement('div');
        prog.className = 'topic-progress';
        prog.innerHTML = `
      <span class="tp-pct">0%</span>
      <div class="tp-bar"><div></div></div>
      <span class="tp-count">0/0</span>
    `;
        head.appendChild(prog);
        const bookList = topic.querySelector('.book-list');
        if (bookList) {
            bookList.classList.add('book-list');
            bookList.querySelectorAll(':scope > .book').forEach((bookEl, i) => {
                if (bookEl.dataset.bookInit) return;
                bookEl.dataset.bookInit = '1';
                const titleEl = bookEl.querySelector('.title');
                const authorEl = bookEl.querySelector('.author');
                const title = titleEl ? titleEl.textContent.trim() : '';
                const author = authorEl ? authorEl.textContent.trim() : '';
                const bkKey = makeBookKey(title, author);
                if (!state.booksRead) state.booksRead = {};
                const wrap = document.createElement('div');
                wrap.className = 'book-check' + (state.booksRead[bkKey] ? ' read' : '');
                wrap.innerHTML = `
          <input type="checkbox" data-bk-read ${state.booksRead[bkKey] ? 'checked' : ''} />
          <div class="bc-text">
            <div class="title">${escapeHtml(title)}</div>
            ${author ? '<div class="author">' + escapeHtml(author) + '</div>' : ''}
          </div>
        `;
                bookEl.replaceWith(wrap);
                const cb = wrap.querySelector('input[type="checkbox"]');
                cb.addEventListener('change', () => {
                    state.booksRead[bkKey] = cb.checked;
                    wrap.classList.toggle('read', cb.checked);
                    save();
                    updateTopicProgress(topic);
                    updateProgress();
                    showToast(cb.checked ? 'Book marked as read' : 'Book unmarked');
                });
            });
        }
        updateTopicProgress(topic);
    });
}

function updateTopicProgress(topic) {
    const id = topic.dataset.id;
    const totalBooks = topic.querySelectorAll('.book-check').length;
    const readBooks = topic.querySelectorAll('.book-check.read').length;
    const isDone = state.done[id] ? 1 : 0;
    const totalItems = totalBooks + 1;
    const completed = readBooks + isDone;
    const pct = totalItems > 0 ? Math.round((completed / totalItems) * 100) : (isDone ? 100 : 0);
    const pctEl = topic.querySelector('.tp-pct');
    const barEl = topic.querySelector('.tp-bar > div');
    const cntEl = topic.querySelector('.tp-count');
    if (pctEl) pctEl.textContent = pct + '%';
    if (barEl) barEl.style.width = pct + '%';
    if (cntEl) cntEl.textContent = completed + '/' + totalItems;
}

document.addEventListener('click', e => {
    const head = e.target.closest('.topic-head');
    if (head) {
        const topic = head.closest('.topic');
        if (topic) { topic.classList.toggle('open'); return; }
    }
    const btn = e.target.closest('button[data-action]');
    if (btn) {
        const action = btn.dataset.action;
        const topic = btn.closest('.topic');
        const id = topic ? topic.dataset.id : null;
        if (!id) return;
        if (action === 'complete') markDone(id, btn);
        else if (action === 'quiz') startQuiz(id);
    }
});

function markDone(id, btn) {
    const wasDone = !!state.done[id];
    state.done[id] = !wasDone;
    const t = today();
    if (state.done[id]) {
        if (!state.completionLog[t]) state.completionLog[t] = [];
        if (!state.completionLog[t].includes(id)) state.completionLog[t].push(id);
    } else {
        if (state.completionLog[t]) state.completionLog[t] = state.completionLog[t].filter(x => x !== id);
    }
    save();
    if (state.done[id]) {
        btn.textContent = '✓ Completed';
        btn.classList.add('done');
        btn.closest('.topic').classList.add('done');
        const streakInfo = bumpStreak();
        save();
        fireConfetti();
        const msg = COMPLETE_MSGS[Math.floor(Math.random() * COMPLETE_MSGS.length)];
        if (streakInfo.newMilestone) showToast(streakInfo.milestoneMsg + ' · ' + msg);
        else {
            const prefix = streakInfo.current > 1 ? '🔥 ' + streakInfo.current + ' days · ' : '';
            showToast(prefix + msg);
        }
    } else {
        btn.textContent = 'Mark complete';
        btn.classList.remove('done');
        btn.closest('.topic').classList.remove('done');
    }
    const topic = btn.closest('.topic');
    if (topic) updateTopicProgress(topic);
}

function resetAll() {
    if (confirm('Reset all progress, streak, hours, and kanban data?')) {
        state = { done: {}, streak: { current: 0, longest: 0, lastDate: null }, hours: {}, completionLog: {} };
        kanban = { cards: [] };
        timerState = { running: false, startedAt: null };
        document.getElementById('timer-btn').textContent = '▶ Start';
        document.getElementById('timer-btn').classList.remove('running');
        save();
        saveKanban();
        location.reload();
    }
}

function startQuiz(id) {
    const container = document.getElementById('quiz-' + id);
    const questions = QUIZZES[id];
    if (!questions) return;
    if (container.classList.contains('show')) { container.classList.remove('show'); return; }
    let html = '<h4>Test: ' + id.replace(/-/g, ' ').toUpperCase() + '</h4>';
    html += '<p class="meta">' + questions.length + ' questions. Score 70%+ to pass.</p>';
    questions.forEach((q, i) => {
        html += '<div class="question" data-q="' + i + '"><div class="q-text"><span class="num">Q' + (i + 1) + '.</span> ' + q.q + '</div>';
        q.opts.forEach((opt, j) => {
            html += '<label class="option"><input type="radio" name="q' + id + '_' + i + '" value="' + j + '"> ' + opt + '</label>';
        });
        html += '<div class="explanation" data-exp="' + i + '">' + q.e + '</div></div>';
    });
    html += '<div class="quiz-actions"><button class="primary" data-quiz-action="submit" data-quiz-id="' + id + '">Submit</button><button data-quiz-action="reveal" data-quiz-id="' + id + '">Show answers</button><button data-quiz-action="close" data-quiz-id="' + id + '">Close</button></div>';
    html += '<div class="quiz-result" id="result-' + id + '" style="display:none"></div>';
    container.innerHTML = html;
    container.classList.add('show');
}

document.addEventListener('click', e => {
    const b = e.target.closest('[data-quiz-action]');
    if (!b) return;
    const action = b.dataset.quizAction;
    const id = b.dataset.quizId;
    if (action === 'submit') submitQuiz(id);
    else if (action === 'reveal') revealQuiz(id);
    else if (action === 'close') document.getElementById('quiz-' + id).classList.remove('show');
});

function submitQuiz(id) {
    const questions = QUIZZES[id];
    const container = document.getElementById('quiz-' + id);
    let correct = 0;
    questions.forEach((q, i) => {
        const selected = container.querySelector('input[name="q' + id + '_' + i + '"]:checked');
        const opts = container.querySelectorAll('[data-q="' + i + '"] .option');
        opts.forEach((o, j) => {
            if (j === q.a) o.classList.add('correct');
            if (selected && parseInt(selected.value) === j && j !== q.a) o.classList.add('wrong');
        });
        if (selected && parseInt(selected.value) === q.a) correct++;
        container.querySelector('[data-exp="' + i + '"]').style.display = 'block';
    });
    const pct = Math.round(correct / questions.length * 100);
    const result = document.getElementById('result-' + id);
    result.style.display = 'block';
    result.className = 'quiz-result ' + (pct >= 70 ? 'pass' : 'fail');
    let msg;
    if (pct === 100) { msg = PERFECT_MSGS[Math.floor(Math.random() * PERFECT_MSGS.length)]; fireConfetti(true); }
    else if (pct >= 70) { msg = PASS_MSGS[Math.floor(Math.random() * PASS_MSGS.length)]; fireConfetti(); }
    else { msg = FAIL_MSGS[Math.floor(Math.random() * FAIL_MSGS.length)]; }
    bumpStreak(); save();
    result.innerHTML = '<strong>' + correct + ' / ' + questions.length + ' (' + pct + '%)</strong><span class="msg">' + msg + '</span>';
    showToast(msg);
}
function revealQuiz(id) {
    const questions = QUIZZES[id];
    const container = document.getElementById('quiz-' + id);
    questions.forEach((q, i) => {
        const opts = container.querySelectorAll('[data-q="' + i + '"] .option');
        opts.forEach((o, j) => { if (j === q.a) o.classList.add('reveal'); });
        container.querySelector('[data-exp="' + i + '"]').style.display = 'block';
    });
}

let toastTimer = null;
function showToast(msg) {
    const t = document.getElementById('toast');
    t.innerHTML = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 4500);
}

const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let confettiAnimating = false;
function resizeCanvas() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
window.addEventListener('resize', resizeCanvas); resizeCanvas();
const COLORS = ['#d97757', '#c9a96e', '#7fb069', '#f5efe4', '#c97064', '#d4a574'];
function fireConfetti(extra) {
    const count = extra ? 180 : 90;
    const ox = window.innerWidth / 2, oy = window.innerHeight / 2;
    for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 4 + Math.random() * 8;
        particles.push({
            x: ox + (Math.random() - 0.5) * 80, y: oy + (Math.random() - 0.5) * 40,
            vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, gravity: 0.18,
            size: 4 + Math.random() * 6, color: COLORS[Math.floor(Math.random() * COLORS.length)],
            rotation: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - 0.5) * 0.3,
            life: 1, decay: 0.008 + Math.random() * 0.005, shape: Math.random() < 0.3 ? 'star' : 'rect'
        });
    }
    if (!confettiAnimating) { confettiAnimating = true; requestAnimationFrame(updateConfetti); }
}
function drawStar(c, x, y, r) {
    c.beginPath();
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const a2 = ((i + 0.5) / 5) * Math.PI * 2 - Math.PI / 2;
        c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        c.lineTo(x + Math.cos(a2) * r * 0.45, y + Math.sin(a2) * r * 0.45);
    }
    c.closePath();
}
function updateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter(p => p.life > 0);
    particles.forEach(p => {
        p.vy += p.gravity; p.x += p.vx; p.y += p.vy; p.rotation += p.rotSpeed; p.life -= p.decay;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color;
        if (p.shape === 'star') { drawStar(ctx, 0, 0, p.size); ctx.fill(); }
        else ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
    });
    if (particles.length > 0) requestAnimationFrame(updateConfetti);
    else { confettiAnimating = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
}

document.querySelectorAll('#heatmap-mode button').forEach(btn => {
    if (btn.dataset.mode === state.heatmapMode) btn.classList.add('active');
    btn.addEventListener('click', () => {
        state.heatmapMode = btn.dataset.mode;
        save();
        document.querySelectorAll('#heatmap-mode button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderGrid();
        updateStats();
        showToast('Heatmap: ' + (state.heatmapMode === 'pomo' ? 'Pomodoro only' : state.heatmapMode === 'both' ? 'Study + Pomodoro' : 'Study only'));
    });
});

document.getElementById('work-timer-toggle').addEventListener('click', () => {
    const el = document.getElementById('work-timer');
    if (el.classList.contains('minimized')) toggleMinimizeWorkTimer();
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    el.style.boxShadow = '0 10px 28px rgba(217,119,87,0.5)';
    setTimeout(() => el.style.boxShadow = '', 800);
});

document.querySelectorAll('aside a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        e.preventDefault();
        const t = document.querySelector(a.getAttribute('href'));
        if (t) {
            t.scrollIntoView({ behavior: 'smooth', block: 'start' });
            document.querySelectorAll('aside a').forEach(x => x.classList.remove('active'));
            a.classList.add('active');
        }
    });
});

function renderKanban() {
    ['backlog', 'todo', 'doing', 'done'].forEach(status => {
        const list = document.querySelector(`.kanban-list[data-list="${status}"]`);
        const cards = kanban.cards.filter(c => c.status === status);
        list.innerHTML = '';
        cards.forEach(card => list.appendChild(buildCard(card)));
        document.querySelector(`[data-count="${status}"]`).textContent = cards.length;
    });


    attachDndHandlers();
}

function buildCard(card) {
    const el = document.createElement('div');
    el.className = 'kanban-card';
    // el.draggable = true;
    el.dataset.id = card.id;
    const subCount = card.subtasks ? card.subtasks.length : 0;
    const subDone = card.subtasks ? card.subtasks.filter(s => s.done).length : 0;
    el.innerHTML = `
    <div class="card-title">${escapeHtml(card.title)}</div>
    <div class="card-meta">
      <span>${new Date(card.created).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
      ${subCount ? `<span class="card-sub-count">${subDone}/${subCount} subtasks</span>` : ''}
    </div>
    <div class="card-actions">
      <button data-card-action="toggle">${card.status === 'done' ? '↺ Reopen' : '✓ Complete'}</button>
      <button data-card-action="delete">Delete</button>
    </div>
    <div class="subtasks">
      ${(card.subtasks || []).map(s => `
        <div class="subtask ${s.done ? 'done' : ''}" data-subid="${s.id}">
          <input type="checkbox" ${s.done ? 'checked' : ''} data-sub-toggle />
          <span>${escapeHtml(s.text)}</span>
          <button class="del-sub" data-sub-delete title="Delete">×</button>
        </div>
      `).join('')}
    </div>
    <div class="add-sub-form">
      <input type="text" placeholder="Add subtask..." data-sub-input />
      <button data-sub-add>+</button>
    </div>
  `;
    return el;
}

function addCard() {
    const input = document.getElementById('kanban-new-title');
    const status = document.getElementById('kanban-new-status').value;
    const title = input.value.trim();
    if (!title) { input.focus(); return; }
    kanban.cards.push({ id: uid(), title, status, created: Date.now(), subtasks: [], completedAt: null });
    saveKanban();
    renderKanban();
    input.value = '';
    showToast('Card added to ' + status);
}

function isKanbanInteractiveTarget(target) {
    return !!target.closest('button, input, select, textarea, a, label');
}

function clearKanbanDropTargets() {
    document.querySelectorAll('.kanban-col.drop-target').forEach(col => col.classList.remove('drop-target'));
}

function markKanbanDropTarget(clientX, clientY) {
    clearKanbanDropTargets();
    const dropCol = document.elementFromPoint(clientX, clientY)?.closest('.kanban-col');
    if (dropCol) dropCol.classList.add('drop-target');
    return dropCol;
}

function attachPointerDrag(card) {
    if (card.dataset.pointerDragInit) return;
    card.dataset.pointerDragInit = '1';

    card.addEventListener('pointerdown', e => {
        if (e.button !== 0 || isKanbanInteractiveTarget(e.target)) return;

        const rect = card.getBoundingClientRect();
        const drag = {
            id: card.dataset.id,
            startX: e.clientX,
            startY: e.clientY,
            offsetX: e.clientX - rect.left,
            offsetY: e.clientY - rect.top,
            started: false
        };

        function moveAt(clientX, clientY) {
            card.style.setProperty('--drag-x', `${clientX - drag.offsetX}px`);
            card.style.setProperty('--drag-y', `${clientY - drag.offsetY}px`);
        }

        function startDrag() {
            if (drag.started) return;
            drag.started = true;
            card.classList.add('pointer-dragging', 'dragging', 'no-transition');
            card.style.setProperty('--drag-width', `${rect.width}px`);
            card.style.left = '0';
            card.style.top = '0';
            moveAt(e.clientX, e.clientY);
            try { card.setPointerCapture(e.pointerId); } catch (_) { }
        }

        function onPointerMove(moveEvent) {
            const dx = Math.abs(moveEvent.clientX - drag.startX);
            const dy = Math.abs(moveEvent.clientY - drag.startY);
            if (!drag.started && dx + dy > 5) startDrag();
            if (!drag.started) return;
            moveEvent.preventDefault();
            moveAt(moveEvent.clientX, moveEvent.clientY);
            markKanbanDropTarget(moveEvent.clientX, moveEvent.clientY);

            if (card.classList.contains('no-transition')) {
                card.classList.remove('no-transition');
            }
        }

        function onPointerUp(upEvent) {
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', onPointerUp);
            window.removeEventListener('pointercancel', onPointerUp);

            if (!drag.started) return;
            upEvent.preventDefault();
            const dropCol = markKanbanDropTarget(upEvent.clientX, upEvent.clientY);
            clearKanbanDropTargets();
            card.classList.remove('pointer-dragging', 'dragging');
            card.style.removeProperty('--drag-width');
            card.style.removeProperty('--drag-x');
            card.style.removeProperty('--drag-y');
            card.style.left = '';
            card.style.top = '';
            try { card.releasePointerCapture(upEvent.pointerId); } catch (_) { }

            if (dropCol) {
                moveKanbanCardToStatus(drag.id, dropCol.dataset.status);
            }
        }

        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
        window.addEventListener('pointercancel', onPointerUp);
    });
}

function attachDndHandlers() {
    document.querySelectorAll('.kanban-card').forEach(card => {
        attachPointerDrag(card);
        card.addEventListener('dragstart', e => {
            if (isKanbanInteractiveTarget(e.target)) {
                e.preventDefault();
                return;
            }
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', card.dataset.id);
            card.classList.add('dragging');
        });
        card.addEventListener('dragend', () => {
            card.classList.remove('dragging');
            clearKanbanDropTargets();
        });
    });
    document.querySelectorAll('.kanban-col').forEach(col => {
        if (col.dataset.nativeDndInit) return;
        col.dataset.nativeDndInit = '1';
        col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('drop-target'); });
        col.addEventListener('dragleave', () => col.classList.remove('drop-target'));
        col.addEventListener('drop', e => {
            e.preventDefault();
            col.classList.remove('drop-target');
            const id = e.dataTransfer.getData('text/plain');
            moveKanbanCardToStatus(id, col.dataset.status);
        });
    });
}

document.addEventListener('click', e => {
    const addBtn = e.target.closest('#kanban-add-btn');
    if (addBtn) { addCard(); return; }
    const cardBtn = e.target.closest('[data-card-action]');
    if (cardBtn) {
        const card = cardBtn.closest('.kanban-card');
        const c = kanban.cards.find(x => x.id === card.dataset.id);
        const action = cardBtn.dataset.cardAction;
        if (action === 'delete') {
            if (confirm('Delete this card and its subtasks?')) {
                kanban.cards = kanban.cards.filter(x => x.id !== card.dataset.id);
                saveKanban(); renderKanban();
            }
        } else if (action === 'toggle') {
            const prevStatus = c.status;
            c.status = c.status === 'done' ? 'todo' : 'done';
            if (c.status === 'done') {
                c.completedAt = new Date().toISOString().slice(0, 10);
                const streakInfo = bumpStreak(); save();
                fireConfetti();
                showToast('Card complete · ' + (streakInfo.current > 1 ? '🔥' + streakInfo.current + ' days · ' : '') + COMPLETE_MSGS[Math.floor(Math.random() * COMPLETE_MSGS.length)]);
            } else {
                c.completedAt = null;
            }
            saveKanban(); renderKanban();
        }
        return;
    }
    const subAdd = e.target.closest('[data-sub-add]');
    if (subAdd) {
        const card = subAdd.closest('.kanban-card');
        const input = card.querySelector('[data-sub-input]');
        const txt = input.value.trim();
        if (!txt) return;
        const c = kanban.cards.find(x => x.id === card.dataset.id);
        if (!c.subtasks) c.subtasks = [];
        c.subtasks.push({ id: uid(), text: txt, done: false });
        saveKanban(); renderKanban();
        return;
    }
    const subDel = e.target.closest('[data-sub-delete]');
    if (subDel) {
        const sub = subDel.closest('.subtask');
        const card = subDel.closest('.kanban-card');
        const c = kanban.cards.find(x => x.id === card.dataset.id);
        c.subtasks = c.subtasks.filter(s => s.id !== sub.dataset.subid);
        saveKanban(); renderKanban();
    }
});

document.addEventListener('change', e => {
    if (e.target.matches('[data-sub-toggle]')) {
        const sub = e.target.closest('.subtask');
        const card = e.target.closest('.kanban-card');
        const c = kanban.cards.find(x => x.id === card.dataset.id);
        const s = c.subtasks.find(x => x.id === sub.dataset.subid);
        s.done = e.target.checked;
        if (s.done) {
            if (!state.subCompletionLog) state.subCompletionLog = {};
            const t = today();
            state.subCompletionLog[t] = (state.subCompletionLog[t] || 0) + 1;
            const streakInfo = bumpStreak(); save();
            showToast('Subtask done · ' + (streakInfo.current > 1 ? '🔥' + streakInfo.current + ' days' : 'nice'));
        }
        saveKanban(); renderKanban();
    }
});

document.addEventListener('keydown', e => {
    const t = e.target;
    if (t && t.id === 'kanban-new-title' && e.key === 'Enter') { addCard(); return; }
    if (t && t.matches('[data-sub-input]') && e.key === 'Enter') {
        const card = t.closest('.kanban-card');
        const c = kanban.cards.find(x => x.id === card.dataset.id);
        const txt = t.value.trim();
        if (!txt) return;
        if (!c.subtasks) c.subtasks = [];
        c.subtasks.push({ id: uid(), text: txt, done: false });

        saveKanban(); renderKanban();

        const newCard = document.querySelector(`.kanban-card[data-id="${card.dataset.id}"]`);
        if (newCard) {
            const newInput = newCard.querySelector('[data-sub-input]');
            if (newInput) newInput.focus();
        }
    }
});

const WT_WORK_MS = 25 * 60 * 1000;
const WT_BREAK_MS = 5 * 60 * 1000;

function saveWorkTimer() {
    const persist = {
        running: workTimer.running,
        mode: workTimer.mode,
        remainingMs: workTimer.remainingMs,
        cycles: workTimer.cycles,
        workSecToday: workTimer.workSecToday,
        workDay: workTimer.workDay
    };
    localStorage.setItem(WT_KEY, JSON.stringify(persist));
    scheduleAppDataFileSave();
}

function wtTick() {
    if (!workTimer.running) return;
    workTimer.intervalId = null;
    workTimer.remainingMs -= 1000;
    if (workTimer.workDay === today() && workTimer.mode === 'work') {
        workTimer.workSecToday += 1;
    }
    if (workTimer.remainingMs <= 0) {
        if (workTimer.mode === 'work') {
            workTimer.cycles += 1;
            const t = today();
            const elapsedMin = WT_WORK_MS / 60000;
            state.pomoHours[t] = (state.pomoHours[t] || 0) + (elapsedMin / 60);
            save();
            fireConfetti();
            showToast('🍅 Work session complete · take a break.');
            workTimer.mode = 'break';
            workTimer.remainingMs = WT_BREAK_MS;
        } else {
            showToast('☕ Break over — back to work.');
            workTimer.mode = 'work';
            workTimer.remainingMs = WT_WORK_MS;
        }
        save();
        saveWorkTimer();
        renderWt();
        if (workTimer.running) {
            workTimer.intervalId = setTimeout(wtTick, 1000);
        }
        return;
    }
    renderWt();
    if (workTimer.running) {
        updateStats();
        updatePomoCard();
        renderGrid();
        workTimer.intervalId = setTimeout(wtTick, 1000);
    }
}

function toggleWorkTimer() {
    if (workTimer.running) {
        workTimer.running = false;
        if (workTimer.intervalId) { clearTimeout(workTimer.intervalId); workTimer.intervalId = null; }
        if (workTimer.mode === 'work') {
            const elapsedMs = WT_WORK_MS - workTimer.remainingMs;
            if (elapsedMs > 0) {
                const t = today();
                state.pomoHours[t] = (state.pomoHours[t] || 0) + (elapsedMs / 3600000);
                save();
            }
            workTimer.remainingMs = WT_WORK_MS;
        }
        document.getElementById('wt-toggle').textContent = '▶ Start';
        document.getElementById('wt-toggle').style.background = 'var(--accent)';
        document.getElementById('wt-toggle').style.color = '#1a1815';
        saveWorkTimer();
        renderGrid();
        updateStats();
        updatePomoCard();
        showToast('Work timer paused.');
    } else {
        if (workTimer.workDay !== today()) { workTimer.workSecToday = 0; workTimer.workDay = today(); }
        workTimer.running = true;
        document.getElementById('wt-toggle').textContent = '⏸ Pause';
        document.getElementById('wt-toggle').style.background = 'var(--success)';
        document.getElementById('wt-toggle').style.color = '#1a1815';
        showToast(workTimer.mode === 'work' ? '🍅 Focus. 25 minutes starts now.' : '☕ Break started.');
        saveWorkTimer();
        renderWt();
        workTimer.intervalId = setTimeout(wtTick, 1000);
    }
}
function resetWorkTimer() {
    workTimer.running = false;
    if (workTimer.intervalId) { clearTimeout(workTimer.intervalId); workTimer.intervalId = null; }
    workTimer.mode = 'work';
    workTimer.remainingMs = WT_WORK_MS;
    workTimer.cycles = 0;
    workTimer.workSecToday = 0;
    workTimer.workDay = today();
    saveWorkTimer();
    renderWt();
    showToast('Work timer reset.');
}
function skipWorkPhase() {
    if (workTimer.running) { workTimer.running = false; if (workTimer.intervalId) { clearTimeout(workTimer.intervalId); workTimer.intervalId = null; } }
    if (workTimer.mode === 'work') {
        workTimer.cycles += 1;
        const t = today();
        const elapsedH = (WT_WORK_MS - workTimer.remainingMs) / 3600000;
        state.pomoHours[t] = (state.pomoHours[t] || 0) + elapsedH;
        save();
        workTimer.mode = 'break';
        workTimer.remainingMs = WT_BREAK_MS;
    } else {
        workTimer.mode = 'work';
        workTimer.remainingMs = WT_WORK_MS;
    }
    saveWorkTimer();
    renderWt();
}
function renderWt() {
    const t = Math.max(0, workTimer.remainingMs);
    const m = String(Math.floor(t / 60000)).padStart(2, '0');
    const s = String(Math.floor((t % 60000) / 1000)).padStart(2, '0');
    document.getElementById('wt-display').textContent = m + ':' + s;
    const modeEl = document.getElementById('wt-mode');
    if (workTimer.mode === 'work') { modeEl.textContent = 'WORK'; modeEl.className = 'mode work'; }
    else { modeEl.textContent = 'BREAK'; modeEl.className = 'mode break'; }
    const sessionsToday = workTimer.workDay === today() ? Math.floor(workTimer.workSecToday / 60 / 25) : 0;
    document.getElementById('wt-cycles').textContent =
        'Cycle ' + workTimer.cycles + ' · ' + sessionsToday + ' sessions today';
    document.getElementById('wt-toggle').textContent = workTimer.running ? '⏸ Pause' : '▶ Start';
    document.getElementById('wt-toggle').style.background = workTimer.running ? 'var(--success)' : 'var(--accent)';
    document.getElementById('wt-toggle').style.color = '#1a1815';
}
function toggleMinimizeWorkTimer() {
    const el = document.getElementById('work-timer');
    el.classList.toggle('minimized');
    const btn = el.querySelector('.minimize-btn');
    btn.textContent = el.classList.contains('minimized') ? '+' : '−';
    btn.title = el.classList.contains('minimized') ? 'Restore' : 'Minimize';
}

function saveBooks() {
    localStorage.setItem(BOOK_KEY, JSON.stringify(books));
    scheduleAppDataFileSave();
}

function makeBookKey(bookTitle, author) {
    return (bookTitle + '|' + (author || '')).slice(0, 200).replace(/[\\/]/g, '_');
}

function setupBookTrackers() {
    document.querySelectorAll('.book, .book-check').forEach(bookEl => {
        if (bookEl.dataset.trackerInit) return;
        bookEl.dataset.trackerInit = '1';
        const titleEl = bookEl.querySelector('.title');
        const authorEl = bookEl.querySelector('.author');
        if (!titleEl) return;
        const title = titleEl.textContent.trim();
        const author = authorEl ? authorEl.textContent.trim() : '';
        const key = makeBookKey(title, author);
        if (!books[key]) books[key] = { total: 0, current: 0, history: [] };
        const btn = document.createElement('button');
        btn.className = 'book-track-btn';
        btn.textContent = '📖 Track';
        btn.addEventListener('click', e => {
            e.stopPropagation();
            const tracker = bookEl.querySelector('.book-tracker');
            tracker.classList.toggle('open');
            renderBookTracker(bookEl, key, title);
        });
        bookEl.appendChild(btn);
        const tracker = document.createElement('div');
        tracker.className = 'book-tracker';
        tracker.innerHTML = `
      <div class="row">
        <label>Total pages</label><input type="number" min="0" data-bk-total />
        <label>Current page</label><input type="number" min="0" data-bk-current />
        <button data-bk-save style="padding:4px 12px;font-size:0.78rem;">Save</button>
      </div>
      <div class="book-progress"><div data-bk-bar style="width:0%"></div></div>
      <div class="book-stats" data-bk-stats></div>
    `;
        bookEl.appendChild(tracker);
        tracker.querySelector('[data-bk-total]').value = books[key].total || '';
        tracker.querySelector('[data-bk-current]').value = books[key].current || '';
        tracker.querySelector('[data-bk-save]').addEventListener('click', e => {
            e.stopPropagation();
            const newTotal = parseInt(tracker.querySelector('[data-bk-total]').value) || 0;
            const newCurrent = parseInt(tracker.querySelector('[data-bk-current]').value) || 0;
            if (newCurrent > newTotal && newTotal > 0) {
                showToast('Current page cannot exceed total pages.'); return;
            }
            const prevCurrent = books[key].current || 0;
            books[key].total = newTotal;
            books[key].current = newCurrent;
            const delta = newCurrent - prevCurrent;
            if (delta > 0) {
                if (!state.bookLog) state.bookLog = {};
                const t = today();
                state.bookLog[t] = (state.bookLog[t] || 0) + delta;
                save();
            }
            saveBooks();
            renderBookTracker(bookEl, key, title);
            renderGrid();
            showToast(delta > 0 ? '+' + delta + ' pages logged' : 'Saved.');
        });
        renderBookTracker(bookEl, key, title);
    });
}

function renderBookTracker(bookEl, key, title) {
    const b = books[key];
    const tracker = bookEl.querySelector('.book-tracker');
    if (!tracker) return;
    const total = b.total || 0;
    const cur = b.current || 0;
    const pct = total > 0 ? Math.min(100, Math.round(cur / total * 100)) : 0;
    const bar = tracker.querySelector('[data-bk-bar]');
    if (bar) bar.style.width = pct + '%';
    const todayPages = (state.bookLog && state.bookLog[today()]) || 0;
    const stats = tracker.querySelector('[data-bk-stats]');
    if (stats) {
        stats.innerHTML = total > 0
            ? `<span><strong>${pct}%</strong> complete</span>
         <span>Page <strong>${cur}</strong> / <strong>${total}</strong></span>
         <span class="today-stat">Today: <strong>${todayPages}</strong> pages</span>`
            : `<span>Enter total pages to track progress.</span>`;
    }
    const btn = bookEl.querySelector('.book-track-btn');
    if (btn && total > 0) btn.textContent = `📖 ${pct}%`;
}

window.toggleMinimizeWorkTimer = toggleMinimizeWorkTimer;
window.toggleWorkTimer = toggleWorkTimer;
window.resetWorkTimer = resetWorkTimer;
window.skipWorkPhase = skipWorkPhase;
window.toggleTimer = toggleTimer;
window.resetTimerToday = resetTimerToday;
window.resetAll = resetAll;

async function bootApp() {
    await hydrateAppTrackerFromFile();
    setupUiSettings();
    setupBackupControls();
    applyState();
    setupTopicProgress();
    updateProgress();
    updateStreak();
    renderGrid();
    updateStats();
    updatePomoCard();
    updateTimerDisplay();
    renderKanban();
    setupBookTrackers();
    renderWt();
    await bootAppTracker();
    scheduleAppDataFileSave();

    if (!state.streak.lastDate) {
        setTimeout(() => showToast('Welcome. 🔥 Complete something to start your streak.'), 600);
    } else if (state.streak.lastDate !== today()) {
        setTimeout(() => {
            const diff = daysBetween(state.streak.lastDate, today());
            if (diff === 1) showToast('🔥 Day ' + (state.streak.current + 1) + ' loading. Complete something to keep the streak alive.');
            else if (diff > 1) showToast('Streak reset. Day 1 starts now.');
        }, 600);
    }
}

bootApp();









