import { useState, useEffect, useRef, useCallback } from "react";

// ─── THEME ───────────────────────────────────────────────────────────────────
const theme = {
  bg: "#0a0a0f",
  surface: "#12121c",
  card: "#1a1a2e",
  border: "#2a2a4a",
  gold: "#f5c518",
  goldDark: "#c9a200",
  green: "#00e676",
  red: "#ff1744",
  blue: "#00b0ff",
  purple: "#d500f9",
  text: "#f0f0ff",
  muted: "#6b6b9a",
};

// ─── UTILS ───────────────────────────────────────────────────────────────────
const fmt = (n) => n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ─── PARTICLE BURST ──────────────────────────────────────────────────────────
function Particles({ active }) {
  if (!active) return null;
  const count = 18;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden", zIndex: 50 }}>
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * 360;
        const colors = [theme.gold, theme.green, theme.purple, theme.blue, "#ff6d00"];
        const color = colors[i % colors.length];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: color,
              transform: `rotate(${angle}deg) translate(0, -60px)`,
              animation: `burst 0.8s ease-out forwards`,
              animationDelay: `${i * 20}ms`,
              boxShadow: `0 0 10px ${color}`,
            }}
          />
        );
      })}
    </div>
  );
}

// ─── SLOT MACHINE ────────────────────────────────────────────────────────────
const SLOT_SYMBOLS = ["🐯", "💎", "🍒", "🔔", "⭐", "7️⃣", "🍋", "🍀"];
const SLOT_PAYOUTS = { "🐯": 20, "💎": 15, "7️⃣": 10, "⭐": 7, "🔔": 5, "🍀": 4, "🍒": 3, "🍋": 2 };

function SlotReel({ symbol, spinning, delay = 0 }) {
  return (
    <div
      style={{
        width: 90,
        height: 90,
        background: `linear-gradient(180deg, #0d0d1a 0%, #1a1a3a 50%, #0d0d1a 100%)`,
        border: `2px solid ${theme.border}`,
        borderRadius: 12,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 44,
        boxShadow: spinning
          ? `0 0 20px ${theme.gold}88, inset 0 0 20px #00000066`
          : `inset 0 0 20px #00000066`,
        transition: "box-shadow 0.3s",
        animation: spinning ? `reelSpin 0.1s linear infinite` : "none",
        animationDelay: `${delay}ms`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <span style={{ filter: spinning ? "blur(2px)" : "none", transition: "filter 0.2s" }}>
        {symbol}
      </span>
    </div>
  );
}

function SlotGame({ balance, setBalance, addLog }) {
  const [reels, setReels] = useState(["🍒", "🍋", "🔔"]);
  const [spinning, setSpinning] = useState(false);
  const [bet, setBet] = useState(10);
  const [result, setResult] = useState(null);
  const [burst, setBurst] = useState(false);

  const spin = useCallback(() => {
    if (spinning || balance < bet) return;
    setBalance((b) => b - bet);
    setSpinning(true);
    setResult(null);

    const intervals = reels.map((_, i) =>
      setInterval(() => {
        setReels((r) => {
          const c = [...r];
          c[i] = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
          return c;
        });
      }, 60 + i * 20)
    );

    const stops = [700, 1000, 1300];
    const finalReels = Array.from({ length: 3 }, () =>
      SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)]
    );

    stops.forEach((t, i) => {
      setTimeout(() => {
        clearInterval(intervals[i]);
        setReels((r) => { const c = [...r]; c[i] = finalReels[i]; return c; });
        if (i === 2) {
          setSpinning(false);
          const win = finalReels.every((s) => s === finalReels[0]);
          const mult = win ? SLOT_PAYOUTS[finalReels[0]] || 3 : 0;
          const prize = mult * bet;
          if (win) {
            setBalance((b) => b + prize);
            setResult({ win: true, prize, mult });
            setBurst(true);
            addLog(`🎰 Caça-Níquel | +R$${fmt(prize)} (${mult}x)`);
            setTimeout(() => setBurst(false), 900);
          } else {
            setResult({ win: false });
            addLog(`🎰 Caça-Níquel | -R$${fmt(bet)}`);
          }
        }
      }, t);
    });
  }, [spinning, balance, bet, reels, setBalance, addLog]);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24, position: "relative" }}>
      <Particles active={burst} />
      <div style={{ textAlign: "center" }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: theme.gold, margin: 0, letterSpacing: 2, fontFamily: "'Bebas Neue', cursive" }}>
          🎰 CAÇA-NÍQUEL
        </h2>
        <p style={{ color: theme.muted, fontSize: 12, margin: "4px 0 0" }}>Acerte 3 iguais e ganhe!</p>
      </div>

      <div style={{ display: "flex", gap: 10, padding: "20px 24px", background: "#0d0d1a", borderRadius: 16, border: `1px solid ${theme.border}`, boxShadow: `0 0 40px #00000066` }}>
        {reels.map((s, i) => <SlotReel key={i} symbol={s} spinning={spinning} delay={i * 100} />)}
      </div>

      {result && (
        <div style={{
          padding: "10px 24px",
          borderRadius: 10,
          background: result.win ? `${theme.green}22` : `${theme.red}22`,
          border: `1px solid ${result.win ? theme.green : theme.red}`,
          color: result.win ? theme.green : theme.red,
          fontWeight: 700,
          fontSize: 15,
          textAlign: "center",
        }}>
          {result.win ? `🏆 GANHOU! +R$${fmt(result.prize)} (${result.mult}x)` : "😞 Tente novamente!"}
        </div>
      )}

      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <span style={{ color: theme.muted, fontSize: 13 }}>Aposta:</span>
        {[5, 10, 25, 50, 100].map((v) => (
          <button
            key={v}
            onClick={() => setBet(v)}
            style={{
              padding: "6px 12px",
              borderRadius: 8,
              border: `1px solid ${bet === v ? theme.gold : theme.border}`,
              background: bet === v ? `${theme.gold}22` : "transparent",
              color: bet === v ? theme.gold : theme.muted,
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 700,
              transition: "all 0.2s",
            }}
          >
            R${v}
          </button>
        ))}
      </div>

      <button
        onClick={spin}
        disabled={spinning || balance < bet}
        style={{
          padding: "14px 60px",
          borderRadius: 12,
          border: "none",
          background: spinning || balance < bet
            ? theme.border
            : `linear-gradient(135deg, ${theme.gold}, ${theme.goldDark})`,
          color: spinning || balance < bet ? theme.muted : "#000",
          fontWeight: 900,
          fontSize: 18,
          cursor: spinning || balance < bet ? "not-allowed" : "pointer",
          letterSpacing: 2,
          fontFamily: "'Bebas Neue', cursive",
          boxShadow: spinning ? "none" : `0 4px 20px ${theme.gold}44`,
          transition: "all 0.2s",
          transform: spinning ? "scale(0.97)" : "scale(1)",
        }}
      >
        {spinning ? "GIRANDO..." : "🎰 GIRAR"}
      </button>
    </div>
  );
}

// ─── TIGER GAME (card flip) ───────────────────────────────────────────────────
const TIGER_SYMBOLS = ["🐯", "🐆", "🦁", "🐻", "🦊", "🐺", "🦝", "🐼"];
const TIGER_GRID = 9;

function TigerGame({ balance, setBalance, addLog }) {
  const [cards, setCards] = useState(Array.from({ length: TIGER_GRID }, (_, i) => ({
    id: i, revealed: false, symbol: TIGER_SYMBOLS[Math.floor(Math.random() * TIGER_SYMBOLS.length)], isWild: false
  })));
  const [bet, setBet] = useState(10);
  const [gameActive, setGameActive] = useState(false);
  const [tigerPos, setTigerPos] = useState(null);
  const [result, setResult] = useState(null);
  const [burst, setBurst] = useState(false);
  const [flips, setFlips] = useState(0);
  const MAX_FLIPS = 3;

  const startGame = () => {
    if (balance < bet) return;
    setBalance((b) => b - bet);
    const tiger = Math.floor(Math.random() * TIGER_GRID);
    const newCards = Array.from({ length: TIGER_GRID }, (_, i) => ({
      id: i,
      revealed: false,
      symbol: i === tiger ? "🐯" : TIGER_SYMBOLS[1 + Math.floor(Math.random() * (TIGER_SYMBOLS.length - 1))],
      isTiger: i === tiger,
    }));
    setCards(newCards);
    setTigerPos(tiger);
    setGameActive(true);
    setResult(null);
    setFlips(0);
  };

  const flipCard = (id) => {
    if (!gameActive || cards[id].revealed) return;
    const newCards = cards.map((c) => c.id === id ? { ...c, revealed: true } : c);
    setCards(newCards);
    const newFlips = flips + 1;
    setFlips(newFlips);

    if (cards[id].isTiger) {
      const mult = newFlips === 1 ? 5 : newFlips === 2 ? 3 : 2;
      const prize = bet * mult;
      setBalance((b) => b + prize);
      setResult({ win: true, prize, mult });
      setGameActive(false);
      setBurst(true);
      addLog(`🐯 Tigrin | +R$${fmt(prize)} (${mult}x)`);
      setTimeout(() => setBurst(false), 900);
      // reveal all
      setCards(newCards.map((c) => ({ ...c, revealed: true })));
    } else if (newFlips >= MAX_FLIPS) {
      setResult({ win: false });
      setGameActive(false);
      addLog(`🐯 Tigrin | -R$${fmt(bet)}`);
      setCards(newCards.map((c) => ({ ...c, revealed: true })));
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24, position: "relative" }}>
      <Particles active={burst} />
      <div style={{ textAlign: "center" }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: "#ff6d00", margin: 0, letterSpacing: 2, fontFamily: "'Bebas Neue', cursive" }}>
          🐯 TIGRIN
        </h2>
        <p style={{ color: theme.muted, fontSize: 12, margin: "4px 0 0" }}>
          Encontre o tigre em {MAX_FLIPS} tentativas!
          {gameActive && <span style={{ color: theme.gold }}> ({MAX_FLIPS - flips} restantes)</span>}
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
        {cards.map((card) => (
          <button
            key={card.id}
            onClick={() => flipCard(card.id)}
            style={{
              width: 80,
              height: 80,
              borderRadius: 12,
              border: `2px solid ${card.revealed ? (card.isTiger ? "#ff6d00" : theme.border) : theme.border}`,
              background: card.revealed
                ? (card.isTiger ? `linear-gradient(135deg, #ff6d00, #ff3d00)` : "#1a1a2e")
                : `linear-gradient(135deg, #1e1e3a, #2a2a50)`,
              cursor: gameActive && !card.revealed ? "pointer" : "default",
              fontSize: card.revealed ? 36 : 28,
              transition: "all 0.3s",
              boxShadow: card.revealed && card.isTiger ? `0 0 20px #ff6d00` : "none",
              transform: card.revealed ? "scale(1.05)" : "scale(1)",
            }}
          >
            {card.revealed ? card.symbol : "❓"}
          </button>
        ))}
      </div>

      {result && (
        <div style={{
          padding: "10px 24px", borderRadius: 10,
          background: result.win ? `${theme.green}22` : `${theme.red}22`,
          border: `1px solid ${result.win ? theme.green : theme.red}`,
          color: result.win ? theme.green : theme.red,
          fontWeight: 700, fontSize: 15, textAlign: "center",
        }}>
          {result.win ? `🐯 TIGRE ENCONTRADO! +R$${fmt(result.prize)} (${result.mult}x)` : "😞 O tigre fugiu!"}
        </div>
      )}

      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <span style={{ color: theme.muted, fontSize: 13 }}>Aposta:</span>
        {[5, 10, 25, 50, 100].map((v) => (
          <button key={v} onClick={() => setBet(v)} style={{
            padding: "6px 12px", borderRadius: 8,
            border: `1px solid ${bet === v ? "#ff6d00" : theme.border}`,
            background: bet === v ? "#ff6d0022" : "transparent",
            color: bet === v ? "#ff6d00" : theme.muted,
            cursor: "pointer", fontSize: 13, fontWeight: 700, transition: "all 0.2s",
          }}>{`R$${v}`}</button>
        ))}
      </div>

      <button
        onClick={startGame}
        disabled={gameActive || balance < bet}
        style={{
          padding: "14px 60px", borderRadius: 12, border: "none",
          background: gameActive || balance < bet ? theme.border : `linear-gradient(135deg, #ff6d00, #ff3d00)`,
          color: gameActive || balance < bet ? theme.muted : "#fff",
          fontWeight: 900, fontSize: 18, cursor: gameActive || balance < bet ? "not-allowed" : "pointer",
          letterSpacing: 2, fontFamily: "'Bebas Neue', cursive",
          boxShadow: gameActive ? "none" : `0 4px 20px #ff6d0044`,
          transition: "all 0.2s",
        }}
      >
        {gameActive ? "EM JOGO..." : "🐯 NOVO JOGO"}
      </button>
    </div>
  );
}

// ─── ROCKET GAME ─────────────────────────────────────────────────────────────
function RocketGame({ balance, setBalance, addLog }) {
  const [bet, setBet] = useState(10);
  const [multiplier, setMultiplier] = useState(1.0);
  const [phase, setPhase] = useState("idle"); // idle | flying | crashed | cashed
  const [targetCrash, setTargetCrash] = useState(2.0);
  const [autoCashout, setAutoCashout] = useState("");
  const [burst, setBurst] = useState(false);
  const intervalRef = useRef(null);
  const startRef = useRef(null);

  const startRocket = () => {
    if (balance < bet || phase === "flying") return;
    setBalance((b) => b - bet);
    const crash = 1.1 + Math.random() * 9.9; // random crash between 1.1x and 11x
    setTargetCrash(crash);
    setMultiplier(1.0);
    setPhase("flying");
    startRef.current = Date.now();

    intervalRef.current = setInterval(() => {
      const elapsed = (Date.now() - startRef.current) / 1000;
      const m = Math.pow(1.08, elapsed * 5);
      setMultiplier(m);

      const autoVal = parseFloat(autoCashout);
      if (!isNaN(autoVal) && m >= autoVal) {
        cashout(m, bet);
        return;
      }

      if (m >= crash) {
        clearInterval(intervalRef.current);
        setPhase("crashed");
        setMultiplier(crash);
        addLog(`🚀 Foguetinho | CRASH ${crash.toFixed(2)}x | -R$${fmt(bet)}`);
      }
    }, 50);
  };

  const cashout = (m, b) => {
    clearInterval(intervalRef.current);
    const prize = b * m;
    setBalance((bal) => bal + prize);
    setPhase("cashed");
    setMultiplier(m);
    setBurst(true);
    addLog(`🚀 Foguetinho | Saiu em ${m.toFixed(2)}x | +R$${fmt(prize)}`);
    setTimeout(() => setBurst(false), 900);
  };

  useEffect(() => () => clearInterval(intervalRef.current), []);

  const rocketY = phase === "flying" ? Math.min(80, (multiplier - 1) * 20) : phase === "crashed" ? 0 : 0;
  const colors = phase === "crashed" ? "#ff1744" : phase === "cashed" ? theme.green : theme.blue;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, position: "relative" }}>
      <Particles active={burst} />
      <div style={{ textAlign: "center" }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: theme.blue, margin: 0, letterSpacing: 2, fontFamily: "'Bebas Neue', cursive" }}>
          🚀 FOGUETINHO
        </h2>
        <p style={{ color: theme.muted, fontSize: 12, margin: "4px 0 0" }}>Saia antes do crash!</p>
      </div>

      {/* Rocket display */}
      <div style={{
        width: 280, height: 160, background: `linear-gradient(180deg, #050510 0%, #0d0d2a 100%)`,
        borderRadius: 16, border: `1px solid ${theme.border}`, position: "relative", overflow: "hidden",
        boxShadow: `inset 0 0 30px #00000088`,
      }}>
        {/* Stars */}
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} style={{
            position: "absolute", width: 2, height: 2, borderRadius: "50%", background: "#ffffff66",
            left: `${(i * 47) % 100}%`, top: `${(i * 31) % 100}%`,
          }} />
        ))}
        {/* Trail */}
        {phase === "flying" && (
          <div style={{
            position: "absolute", left: "50%", bottom: `${20 + rocketY}%`,
            transform: "translateX(-50%)",
            width: 4, height: `${rocketY * 0.6}%`,
            background: `linear-gradient(180deg, transparent, ${theme.blue}88, ${theme.gold})`,
            borderRadius: 2,
          }} />
        )}
        {/* Rocket */}
        <div style={{
          position: "absolute", left: "50%", bottom: `${20 + rocketY}%`,
          transform: "translateX(-50%)",
          fontSize: phase === "crashed" ? 32 : 32,
          transition: "bottom 0.05s linear",
          filter: phase === "crashed" ? "grayscale(1)" : `drop-shadow(0 0 8px ${colors})`,
        }}>
          {phase === "crashed" ? "💥" : "🚀"}
        </div>
        {/* Multiplier */}
        <div style={{
          position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
          fontSize: 36, fontWeight: 900, color: colors,
          fontFamily: "'Bebas Neue', cursive", letterSpacing: 2,
          textShadow: `0 0 20px ${colors}`,
          animation: phase === "flying" ? "pulse 0.5s ease-in-out infinite alternate" : "none",
        }}>
          {multiplier.toFixed(2)}x
        </div>
        {phase === "crashed" && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "#ff174422", borderRadius: 16 }}>
            <span style={{ color: theme.red, fontWeight: 900, fontSize: 18, fontFamily: "'Bebas Neue', cursive", letterSpacing: 2 }}>CRASHOU!</span>
          </div>
        )}
        {phase === "cashed" && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: `${theme.green}22`, borderRadius: 16 }}>
            <span style={{ color: theme.green, fontWeight: 900, fontSize: 18, fontFamily: "'Bebas Neue', cursive", letterSpacing: 2 }}>SAIU! +R${fmt(bet * multiplier)}</span>
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <span style={{ color: theme.muted, fontSize: 13 }}>Aposta:</span>
        {[5, 10, 25, 50, 100].map((v) => (
          <button key={v} onClick={() => setBet(v)} style={{
            padding: "6px 12px", borderRadius: 8,
            border: `1px solid ${bet === v ? theme.blue : theme.border}`,
            background: bet === v ? `${theme.blue}22` : "transparent",
            color: bet === v ? theme.blue : theme.muted,
            cursor: "pointer", fontSize: 13, fontWeight: 700, transition: "all 0.2s",
          }}>{`R$${v}`}</button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <span style={{ color: theme.muted, fontSize: 13 }}>Auto-saída:</span>
        <input
          type="number"
          placeholder="ex: 2.5"
          value={autoCashout}
          onChange={(e) => setAutoCashout(e.target.value)}
          style={{
            width: 80, padding: "6px 10px", borderRadius: 8,
            border: `1px solid ${theme.border}`, background: "#0d0d1a",
            color: theme.text, fontSize: 13, outline: "none",
          }}
        />
        <span style={{ color: theme.muted, fontSize: 12 }}>x</span>
      </div>

      <div style={{ display: "flex", gap: 12 }}>
        <button
          onClick={startRocket}
          disabled={phase === "flying" || balance < bet}
          style={{
            padding: "14px 36px", borderRadius: 12, border: "none",
            background: phase === "flying" || balance < bet ? theme.border : `linear-gradient(135deg, ${theme.blue}, #0070cc)`,
            color: phase === "flying" || balance < bet ? theme.muted : "#fff",
            fontWeight: 900, fontSize: 16, cursor: phase === "flying" || balance < bet ? "not-allowed" : "pointer",
            letterSpacing: 2, fontFamily: "'Bebas Neue', cursive",
            boxShadow: phase === "flying" ? "none" : `0 4px 20px ${theme.blue}44`,
            transition: "all 0.2s",
          }}
        >
          🚀 LANÇAR
        </button>
        <button
          onClick={() => cashout(multiplier, bet)}
          disabled={phase !== "flying"}
          style={{
            padding: "14px 36px", borderRadius: 12, border: "none",
            background: phase !== "flying" ? theme.border : `linear-gradient(135deg, ${theme.green}, #00a060)`,
            color: phase !== "flying" ? theme.muted : "#000",
            fontWeight: 900, fontSize: 16, cursor: phase !== "flying" ? "not-allowed" : "pointer",
            letterSpacing: 2, fontFamily: "'Bebas Neue', cursive",
            boxShadow: phase !== "flying" ? "none" : `0 4px 20px ${theme.green}44`,
            transition: "all 0.2s",
          }}
        >
          💰 SAIR!
        </button>
      </div>
    </div>
  );
}

// ─── ROULETTE LITE ────────────────────────────────────────────────────────────
function RouletteGame({ balance, setBalance, addLog }) {
  const [bet, setBet] = useState(10);
  const [choice, setChoice] = useState("red");
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [number, setNumber] = useState(null);
  const [burst, setBurst] = useState(false);

  const RED_NUMS = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];

  const spin = () => {
    if (spinning || balance < bet) return;
    setBalance((b) => b - bet);
    setSpinning(true);
    setResult(null);

    let ticks = 0;
    const interval = setInterval(() => {
      setNumber(Math.floor(Math.random() * 37));
      ticks++;
      if (ticks > 20) {
        clearInterval(interval);
        const final = Math.floor(Math.random() * 37);
        setNumber(final);
        setSpinning(false);

        const isRed = RED_NUMS.includes(final);
        const isGreen = final === 0;
        const isEven = final !== 0 && final % 2 === 0;

        let win = false;
        let mult = 0;
        if (choice === "red" && isRed) { win = true; mult = 2; }
        else if (choice === "black" && !isRed && !isGreen) { win = true; mult = 2; }
        else if (choice === "green" && isGreen) { win = true; mult = 14; }
        else if (choice === "even" && isEven) { win = true; mult = 2; }
        else if (choice === "odd" && !isEven && !isGreen) { win = true; mult = 2; }

        if (win) {
          const prize = bet * mult;
          setBalance((b) => b + prize);
          setResult({ win: true, prize, mult, final });
          setBurst(true);
          addLog(`🎡 Roleta | +R$${fmt(prize)} (${mult}x)`);
          setTimeout(() => setBurst(false), 900);
        } else {
          setResult({ win: false, final });
          addLog(`🎡 Roleta | -R$${fmt(bet)}`);
        }
      }
    }, 80);
  };

  const numColor = (n) => n === 0 ? theme.green : RED_NUMS.includes(n) ? theme.red : theme.muted;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, position: "relative" }}>
      <Particles active={burst} />
      <div style={{ textAlign: "center" }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: theme.purple, margin: 0, letterSpacing: 2, fontFamily: "'Bebas Neue', cursive" }}>
          🎡 ROLETA
        </h2>
        <p style={{ color: theme.muted, fontSize: 12, margin: "4px 0 0" }}>Escolha e torça!</p>
      </div>

      {/* Number display */}
      <div style={{
        width: 120, height: 120, borderRadius: "50%",
        background: number !== null ? `radial-gradient(circle, ${numColor(number)}22, ${theme.card})` : theme.card,
        border: `4px solid ${number !== null ? numColor(number) : theme.border}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: number !== null ? `0 0 30px ${numColor(number)}66` : "none",
        transition: "all 0.1s",
      }}>
        <span style={{ fontSize: 44, fontWeight: 900, color: number !== null ? numColor(number) : theme.muted, fontFamily: "'Bebas Neue', cursive" }}>
          {spinning ? "?" : number !== null ? number : "?"}
        </span>
      </div>

      {result && (
        <div style={{
          padding: "10px 24px", borderRadius: 10,
          background: result.win ? `${theme.green}22` : `${theme.red}22`,
          border: `1px solid ${result.win ? theme.green : theme.red}`,
          color: result.win ? theme.green : theme.red,
          fontWeight: 700, fontSize: 14, textAlign: "center",
        }}>
          {result.win ? `🎉 GANHOU! Número ${result.final} | +R$${fmt(result.prize)}` : `😞 Perdeu! Saiu o ${result.final}`}
        </div>
      )}

      {/* Choice buttons */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        {[
          { id: "red", label: "🔴 Vermelho", color: theme.red },
          { id: "black", label: "⚫ Preto", color: "#888" },
          { id: "green", label: "🟢 Zero (14x)", color: theme.green },
          { id: "even", label: "Par", color: theme.blue },
          { id: "odd", label: "Ímpar", color: theme.purple },
        ].map((opt) => (
          <button key={opt.id} onClick={() => setChoice(opt.id)} style={{
            padding: "8px 14px", borderRadius: 8,
            border: `2px solid ${choice === opt.id ? opt.color : theme.border}`,
            background: choice === opt.id ? `${opt.color}22` : "transparent",
            color: choice === opt.id ? opt.color : theme.muted,
            cursor: "pointer", fontSize: 13, fontWeight: 700, transition: "all 0.2s",
          }}>{opt.label}</button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <span style={{ color: theme.muted, fontSize: 13 }}>Aposta:</span>
        {[5, 10, 25, 50, 100].map((v) => (
          <button key={v} onClick={() => setBet(v)} style={{
            padding: "6px 12px", borderRadius: 8,
            border: `1px solid ${bet === v ? theme.purple : theme.border}`,
            background: bet === v ? `${theme.purple}22` : "transparent",
            color: bet === v ? theme.purple : theme.muted,
            cursor: "pointer", fontSize: 13, fontWeight: 700, transition: "all 0.2s",
          }}>{`R$${v}`}</button>
        ))}
      </div>

      <button
        onClick={spin}
        disabled={spinning || balance < bet}
        style={{
          padding: "14px 60px", borderRadius: 12, border: "none",
          background: spinning || balance < bet ? theme.border : `linear-gradient(135deg, ${theme.purple}, #9900cc)`,
          color: spinning || balance < bet ? theme.muted : "#fff",
          fontWeight: 900, fontSize: 18, cursor: spinning || balance < bet ? "not-allowed" : "pointer",
          letterSpacing: 2, fontFamily: "'Bebas Neue', cursive",
          boxShadow: spinning ? "none" : `0 4px 20px ${theme.purple}44`,
          transition: "all 0.2s",
        }}
      >
        {spinning ? "GIRANDO..." : "🎡 GIRAR"}
      </button>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
const TABS = [
  { id: "slots", label: "🎰 Caça-Níquel" },
  { id: "tiger", label: "🐯 Tigrin" },
  { id: "rocket", label: "🚀 Foguetinho" },
  { id: "roulette", label: "🎡 Roleta" },
];

export default function CasinoApp() {
  const [balance, setBalance] = useState(1000);
  const [activeTab, setActiveTab] = useState("slots");
  const [logs, setLogs] = useState([]);
  const logsRef = useRef(null);

  const addLog = useCallback((msg) => {
    const time = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setLogs((l) => [`[${time}] ${msg}`, ...l].slice(0, 30));
  }, []);

  useEffect(() => {
    if (logsRef.current) logsRef.current.scrollTop = 0;
  }, [logs]);

  return (
    <div style={{
      minHeight: "100vh",
      background: theme.bg,
      fontFamily: "'Rajdhani', sans-serif",
      color: theme.text,
      display: "flex",
      flexDirection: "column",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Rajdhani:wght@400;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes reelSpin { from { transform: translateY(0); } to { transform: translateY(-10px); } }
        @keyframes burst { 0% { transform: rotate(var(--a,0deg)) translate(0,-60px) scale(1); opacity:1; }
          100% { transform: rotate(var(--a,0deg)) translate(0,-120px) scale(0); opacity:0; } }
        @keyframes pulse { from { opacity:1; } to { opacity:0.7; } }
        @keyframes glow { 0%,100%{text-shadow:0 0 10px #f5c518;} 50%{text-shadow:0 0 30px #f5c518,0 0 60px #f5c518;} }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0d0d1a; }
        ::-webkit-scrollbar-thumb { background: #2a2a4a; border-radius: 4px; }
      `}</style>

      {/* Header */}
      <header style={{
        padding: "16px 24px",
        background: `linear-gradient(90deg, ${theme.surface}, #1a1a2e)`,
        borderBottom: `1px solid ${theme.border}`,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        boxShadow: `0 4px 20px #00000066`,
      }}>
        <div>
          <h1 style={{
            fontSize: 28, fontWeight: 900, letterSpacing: 4,
            fontFamily: "'Bebas Neue', cursive",
            background: `linear-gradient(90deg, ${theme.gold}, #fff, ${theme.gold})`,
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            animation: "glow 2s ease-in-out infinite",
          }}>
            ♠ LUCKY STACK ♣
          </h1>
          <p style={{ color: theme.muted, fontSize: 11, letterSpacing: 2 }}>PLATAFORMA DE JOGOS</p>
        </div>
        <div style={{
          padding: "10px 20px", borderRadius: 12,
          background: `linear-gradient(135deg, #1a1a2e, #2a2a4a)`,
          border: `1px solid ${theme.gold}44`,
          textAlign: "right",
        }}>
          <div style={{ color: theme.muted, fontSize: 11, letterSpacing: 1 }}>SALDO</div>
          <div style={{
            fontSize: 22, fontWeight: 900, fontFamily: "'Bebas Neue', cursive",
            color: balance > 0 ? theme.gold : theme.red,
            letterSpacing: 1,
          }}>
            R$ {fmt(balance)}
          </div>
        </div>
      </header>

      {/* Tab nav */}
      <nav style={{
        display: "flex", gap: 4, padding: "12px 16px",
        background: theme.surface, borderBottom: `1px solid ${theme.border}`,
        overflowX: "auto",
      }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "8px 18px", borderRadius: 10, border: "none", whiteSpace: "nowrap",
              background: activeTab === tab.id ? `linear-gradient(135deg, #2a2a5a, #3a3a7a)` : "transparent",
              color: activeTab === tab.id ? theme.text : theme.muted,
              fontWeight: 700, fontSize: 14, cursor: "pointer",
              borderBottom: activeTab === tab.id ? `2px solid ${theme.gold}` : "2px solid transparent",
              transition: "all 0.2s",
              fontFamily: "'Rajdhani', sans-serif",
            }}
          >
            {tab.label}
          </button>
        ))}
        <button
          onClick={() => { setBalance(500); addLog("💰 Saldo recarregado: R$1.000,00"); }}
          style={{
            marginLeft: "auto", padding: "8px 16px", borderRadius: 10, border: `1px solid ${theme.gold}44`,
            background: "transparent", color: theme.gold, fontWeight: 700, fontSize: 13,
            cursor: "pointer", fontFamily: "'Rajdhani', sans-serif", whiteSpace: "nowrap",
          }}
        >
          + Recarregar
        </button>
      </nav>

      {/* Main content */}
      <main style={{ flex: 1, display: "flex", gap: 0, maxWidth: "100%", overflow: "hidden" }}>
        {/* Game area */}
        <div style={{
          flex: 1, padding: "32px 24px",
          display: "flex", alignItems: "flex-start", justifyContent: "center",
          overflowY: "auto",
        }}>
          <div style={{
            background: theme.card, borderRadius: 20, padding: "32px 28px",
            border: `1px solid ${theme.border}`,
            boxShadow: `0 8px 40px #00000066`,
            width: "100%", maxWidth: 460,
          }}>
            {activeTab === "slots" && <SlotGame balance={balance} setBalance={setBalance} addLog={addLog} />}
            {activeTab === "tiger" && <TigerGame balance={balance} setBalance={setBalance} addLog={addLog} />}
            {activeTab === "rocket" && <RocketGame balance={balance} setBalance={setBalance} addLog={addLog} />}
            {activeTab === "roulette" && <RouletteGame balance={balance} setBalance={setBalance} addLog={addLog} />}
          </div>
        </div>

        {/* Log sidebar */}
        <aside style={{
          width: 260, background: theme.surface, borderLeft: `1px solid ${theme.border}`,
          display: "flex", flexDirection: "column",
        }}>
          <div style={{ padding: "12px 16px", borderBottom: `1px solid ${theme.border}` }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: theme.muted, letterSpacing: 2 }}>HISTÓRICO</span>
          </div>
          <div ref={logsRef} style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
            {logs.length === 0 && (
              <div style={{ padding: "20px 16px", color: theme.muted, fontSize: 12, textAlign: "center" }}>
                Nenhuma aposta ainda...
              </div>
            )}
            {logs.map((log, i) => {
              const isWin = log.includes("+R$");
              return (
                <div key={i} style={{
                  padding: "8px 14px", fontSize: 12, lineHeight: 1.5,
                  color: isWin ? theme.green : i === 0 ? theme.text : theme.muted,
                  borderBottom: `1px solid ${theme.border}22`,
                  borderLeft: i === 0 ? `3px solid ${isWin ? theme.green : theme.red}` : "3px solid transparent",
                  transition: "all 0.3s",
                }}>
                  {log}
                </div>
              );
            })}
          </div>
          <div style={{ padding: "12px 16px", borderTop: `1px solid ${theme.border}`, fontSize: 11, color: theme.muted, textAlign: "center" }}>
            ⚠️ Jogue com responsabilidade
          </div>
        </aside>
      </main>
    </div>
  );
}


