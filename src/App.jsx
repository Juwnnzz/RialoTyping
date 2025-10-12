import { useState, useEffect } from "react";

function Overlay({ children, onClose, blockInnerClicks = false }) {
  return (
    <div className="fixed inset-0 z-20" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-md" />
      {/* Jika blockInnerClicks = true, klik pada konten TIDAK menutup overlay */}
      <div
        className="absolute inset-0 flex items-center justify-center p-4"
        onClick={blockInnerClicks ? (e) => e.stopPropagation() : undefined}
      >
        {children}
      </div>
    </div>
  );
}
function ResultsCard({ wpm, accuracy, timeUsed, chars, onPlayAgain, onSubmit }) {
  return (
    <div className="w-full max-w-2xl rounded-2xl bg-[#0F1214] border border-white/10 shadow-2xl p-5 md:p-7 text-white">
      <h3 className="text-acc font-semibold mb-4">Game Results</h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-4">
        {[
          { label: "WPM", value: String(wpm) },
          { label: "ACCURACY", value: `${accuracy}%` },
          { label: "TIME", value: `${timeUsed}s` },
          { label: "CHARACTERS", value: String(chars) },
        ].map((k, i) => (
          <div key={i} className="rounded-xl border border-white/10 bg-black/30 p-4 text-center">
            <div className="text-2xl font-bold text-acc">{k.value}</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-white/70 mt-1">{k.label}</div>
          </div>
        ))}
      </div>

      <div className="divide-y divide-white/10">
        <button
          type="button"
          onClick={onPlayAgain}
          className="w-full flex items-center justify-between py-3 text-left
                     bg-transparent border-0 appearance-none hover:bg-white/5
                     focus:outline-none focus:ring-0"
          style={{ backgroundColor: "transparent", appearance: "none", WebkitAppearance: "none" }}
        >
          <div>
            <div className="font-medium">Play Again</div>
            <div className="text-xs text-white/60">Start a new typing challenge</div>
          </div>
          <div className="text-white/60">››</div>
        </button>

        <button
          type="button"
          onClick={onSubmit}
          className="w-full flex items-center justify-between py-3 text-left
                     bg-transparent border-0 appearance-none hover:bg-white/5
                     focus:outline-none focus:ring-0"
          style={{ backgroundColor: "transparent", appearance: "none", WebkitAppearance: "none" }}
        >
          <div>
            <div className="font-medium">Submit to Leaderboard</div>
            <div className="text-xs text-white/60">Save your score to compete with others</div>
          </div>
          <div className="text-white/60">››</div>
        </button>
      </div>
    </div>
  );
}

function TopHUD({ wpm, accuracy, timeLeft }) {
  return (
    <div
      className="
        fixed z-40 left-1/2 -translate-x-1/2
        top-20 md:top-24
        rounded-full border border-white/10
        bg-black/70 backdrop-blur-md
        shadow-[0_8px_30px_rgba(0,0,0,0.35)]
      "
    >
      <div className="px-4 py-2 md:px-5 md:py-2.5 flex items-center gap-3 md:gap-4 text-xs md:text-sm">
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-full bg-acc" />
          <span className="text-white/70">WPM</span>
          <span className="font-semibold text-white">{wpm}</span>
        </div>

        <span className="w-px h-4 bg-white/15" />

        <div className="flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-full bg-acc" />
          <span className="text-white/70">ACC</span>
          <span className="font-semibold text-white">{accuracy}%</span>
        </div>

        <span className="w-px h-4 bg-white/15" />

        <div className="flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-full bg-acc" />
          <span className="text-white/70">TIME</span>
          <span className="font-semibold text-white">{timeLeft}s</span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [state, setState] = useState("idle");
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [timeSel, setTimeSel] = useState(15);
const [words, setWords] = useState(getRandomWords());
  const [idx, setIdx] = useState(0);
  const [pop, setPop] = useState(false);

  useEffect(() => {
    if (state === "running") {
      document.getElementById("typing-area")?.focus();
    }
  }, [state]);
    const [typed, setTyped] = useState("");
  const [charIdx, setCharIdx] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [wrongChars, setWrongChars] = useState(0);

  const [timeLeft, setTimeLeft] = useState(timeSel);
  useEffect(() => { setTimeLeft(timeSel); }, [timeSel]);

  useEffect(() => {
    if (state !== "running") return;
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          setState("finished");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [state, timeSel]);

  const totalChars = correctChars + wrongChars;
  const accuracy = totalChars ? Math.round((correctChars / totalChars) * 100) : 100;
  const timeUsed = Math.max(0, timeSel - timeLeft);
  const wpm = timeUsed > 0 ? Math.round((correctChars / 5) / (timeUsed / 60)) : 0;

  const [board, setBoard] = useState(() => {
    try { return JSON.parse(localStorage.getItem("rialo_board") || "[]"); }
    catch { return []; }
  });
  function saveBoard(next) {
    setBoard(next);
    try { localStorage.setItem("rialo_board", JSON.stringify(next)); } catch {}
  }

  function resetGame() {
    setIdx(0);
    setTyped("");
    setCharIdx(0);
    setCorrectChars(0);
    setWrongChars(0);
    setTimeLeft(timeSel);
  }
function playAgain() {
  resetGame();
  setWords(getRandomWords()); // ⬅️ ini tambahan untuk acak kata baru
  setState("running");
  setTimeout(() => document.getElementById("typing-area")?.focus(), 0);
}
  function submitScore() {
    const name = (window.prompt("Your name for the leaderboard?", "Player") || "Player").trim();
    const entry = { name, wpm, accuracy, date: Date.now() };
    const next = [...board, entry].sort((a,b)=>b.wpm-a.wpm).slice(0,50);
    saveBoard(next);
    setShowLeaderboard(true);
  }
  function nextWord() {
    setIdx((i) => (i + 1) % words.length);
    setPop(true);
    setTimeout(() => setPop(false), 150);
  }

  function getRandomWords() {
  const wordPool = [
    "rethink", "rebuild", "rialo","crypto", "token", "wallet", "exchange", "buy", "sell", "trade", "market", "order", "spot", "futures",
    "profit", "loss", "leverage", "chart", "bull", "bear", "volume", "price", "limit", "stop", "entry", "exit",
    "liquidity", "staking", "yield", "farm", "reward", "pool", "airdrop", "claim", "bridge", "swap", "gas",
    "node", "epoch", "validator", "miner", "proof", "layer", "bridge", "contract", "network", "chain", "block",
    "hash", "nonce", "sign", "key", "wallet", "address", "ledger", "mint", "burn", "supply", "fee",
    "governance", "dao", "vote", "delegate", "guardian", "builder", "agent", "meta", "verse", "dapp", "nft",
    "collection", "minting", "airdrop", "holder", "claim", "launch", "whitelist", "tier", "ecosystem",
    "focus", "speed", "typing", "dream", "future", "proof", "vision", "build", "deep", "transparency",
    "iron", "bundler", "pure", "jump", "submit", "fire", "ingress", "forest", "well", "able", "blue", "near"
  ];

  const shuffled = [...wordPool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 15).map(t => ({ t, kind: "pending" }));
}

  function onKeyDown(e) {
    if (state !== "running") return;

    const curr = words[idx]?.t ?? "";
    const key = e.key;

    if (key === " " || key === "Enter") {
      e.preventDefault();
      if (typed.length < curr.length) {
        const leftover = curr.length - typed.length;
        if (leftover > 0) setWrongChars((w) => w + leftover);
      }
      setIdx((i) => (i + 1) % words.length);
      setTyped("");
      setCharIdx(0);
      setPop(true); setTimeout(() => setPop(false), 150);
      return;
    }

    if (key === "Backspace") {
      if (typed.length > 0) {
        setTyped((s) => s.slice(0, -1));
        setCharIdx((c) => Math.max(0, c - 1));
      }
      return;
    }

    if (key.length === 1) {
      const next = key;
      const expected = curr[charIdx] ?? "";
      setTyped((s) => s + next);
      setCharIdx((c) => c + 1);
      if (next === expected) setCorrectChars((x) => x + 1);
      else setWrongChars((x) => x + 1);
    }
  }

  return (
    <div className="min-h-screen w-full text-white" style={{ fontFamily: "Space Grotesk, ui-sans-serif" }}>
      <div
        className="fixed inset-0 -z-10 bg-cover bg-center"
        style={{ backgroundImage: "url(${bgPattern})", backgroundColor: "#151515" }}
      />
      <div className="fixed inset-0 -z-10 bg-black/60" />

      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/65 backdrop-blur-lg border-b border-white/10 transition-all duration-300">
        <div className="px-10 h-20 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <img
              src="rialo-Logo"
              alt="RIALO"
              className="h-9 w-auto md:h-10 drop-shadow-[0_0_6px_rgba(255,255,255,0.35)]"
            />
            <div className="flex items-end gap-0 text-lg md:text-xl tracking-wide font-bold pb-1">
              <button
                onClick={() => { setShowLeaderboard(false); setState("idle"); }}
                className="bg-transparent border-0 appearance-none focus:outline-none text-white/85 hover:text-white hover:underline underline-offset-8 transition-all duration-300"
              >
                TYPING
              </button>
              <button
                onClick={() => setShowLeaderboard(true)}
                className="bg-transparent border-0 appearance-none focus:outline-none text-white/65 hover:text-white hover:underline underline-offset-8 transition-all duration-300"
              >
                LEADERBOARD
              </button>
            </div>
          </div>
          <div className="w-32" />
        </div>
      </nav>
    {state === "running" && !showLeaderboard && (
      <TopHUD wpm={wpm} accuracy={accuracy} timeLeft={timeLeft} />
    )}
      <main className="mx-auto max-w-[1200px] px-4 pt-10 pb-24 relative">
<section className="relative">
  <div
    id="typing-area"
    className="
      fixed inset-0
      flex flex-col items-center justify-center
      text-center
      outline-none focus:outline-none focus:ring-0
    "
    tabIndex={0}
    onKeyDown={onKeyDown}
    onClick={(e) => e.currentTarget.focus()}
  >
    <div className="w-full max-w-3xl px-4 select-none mx-auto">
      {/* kata sebelum */}
      <div className="mb-4 text-white/45 text-sm md:text-base tracking-wide">
        {words.slice(Math.max(0, idx - 5), idx).map(w => w.t).join(" ")}
      </div>

      {/* kata aktif */}
      <div
        className={[
          "font-bold leading-tight transition-all duration-300 ease-out",
          "text-[clamp(48px,10vw,120px)]",
          pop ? "scale-110 opacity-100" : "scale-100 opacity-95",
        ].join(" ")}
      >
        {Array.from(words[idx]?.t ?? "").map((ch, i) => {
          let cls = "text-white";
          if (i < typed.length) cls = typed[i] === ch ? "text-acc" : "text-wrong";
          return <span key={i} className={cls}>{ch}</span>;
        })}
      </div>

      {/* kata sesudah */}
      <div className="mt-4 text-white/45 text-sm md:text-base tracking-wide">
        {words.slice(idx + 1, idx + 8).map(w => w.t).join(" ")}
      </div>
    </div>
  </div>
</section>

        <div className="fixed right-6 bottom-6 z-20">
          <div className="rounded-full bg-black/80 border border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.35)] backdrop-blur-md px-3 py-2 flex items-center gap-2 text-sm">
            <span className="px-2 py-1 rounded-full bg-acc/20 text-acc flex items-center gap-1">
              <span className="inline-block w-4 h-4 rounded-full border border-acc" />
              TIME
            </span>
            {[15, 30, 60, 120].map((t) => (
              <button
                key={t}
                onClick={() => setTimeSel(t)}
                className={`px-2.5 py-1 rounded-full ${timeSel === t ? "bg-acc text-black" : "text-white/85 hover:text-white"}`}
              >
                {t}
              </button>
            ))}
            {state === "running" ? (
              <button onClick={() => setState("finished")} className="ml-1 px-3 py-1 rounded-full bg-white/10 hover:bg-white/15">
                End
              </button>
            ) : null}
          </div>
        </div>
        {state === "idle" && !showLeaderboard && (
          <Overlay
            onClose={() => {
              setState("running");
              setTimeout(() => {
                document.getElementById("typing-area")?.focus();
              }, 0);
            }}
            blockInnerClicks={false}
          >
            <div className="text-center space-y-2">
              <h2 className="text-white/90 text-xl md:text-2xl font-semibold">
               RIALO TYPING
              </h2>
              <p className="text-white/60 text-sm">
                Click to focus the game and start typing.
              </p>
            </div>
          </Overlay>
        )}
        {state === "finished" && !showLeaderboard && (
          <Overlay onClose={() => setState("idle")} blockInnerClicks>
            <ResultsCard
              wpm={wpm}
              accuracy={accuracy}
              timeUsed={timeUsed || timeSel}
              chars={totalChars}
              onPlayAgain={playAgain}
              onSubmit={submitScore}
            />
          </Overlay>
        )}
        {showLeaderboard && (
          <Overlay onClose={() => setShowLeaderboard(false)} blockInnerClicks>
            <div className="w-full max-w-2xl rounded-2xl bg-[#0F1214] border border-white/10 shadow-2xl p-5 md:p-7 text-white">
              <h3 className="text-acc font-semibold mb-4">Leaderboard</h3>
              <div className="space-y-2 text-sm">
                {board.length === 0 && <div className="text-white/60">No scores yet.</div>}
                {board.slice(0,10).map((row,i)=>(
                  <div key={`${row.name}-${row.date}-${i}`} className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                    <div className="flex items-center gap-3">
                      <span className="text-white/50 w-6 text-right">{i+1}.</span>
                      <span className="text-white/85 font-medium">{row.name}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-acc font-semibold">{row.wpm} WPM</span>
                      <span className="text-white/60">{row.accuracy}%</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button onClick={()=>saveBoard([])} className="px-3 py-1.5 text-xs rounded-md bg-white/5 hover:bg-white/10 text-white/70">Clear</button>
                <button onClick={()=>setShowLeaderboard(false)} className="px-3 py-1.5 text-xs rounded-md bg-acc text-black">Close</button>
              </div>
            </div>
          </Overlay>
        )}
      </main>
    </div>
  );
}