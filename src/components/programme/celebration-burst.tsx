"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties, type RefObject } from "react";
import { DouceurCoin } from "@/components/coin-ui";
import { withBasePath } from "@/lib/assets";
import styles from "./celebration-burst.module.css";

const duration = 2200;
const overlay = "pointer-events-none fixed inset-0 z-50 overflow-hidden";
const colors = ["#E87A7A", "#F2A65A", "#7BB395", "#F7EFE1"];
const shapes = [styles.square, styles.ribbon, styles.star];
const confetti = Array.from({ length: 40 }, (_, index) => {
  const drift = ((index * 37) % 101) - 50;
  return {
    className: styles.confetti + " " + shapes[index % shapes.length],
    style: {
      "--color": colors[index % colors.length],
      "--drift": drift + "vw",
      "--launch-x": drift * .28 + "vw",
      "--lift": -(35 + (index * 13) % 115) + "px",
      "--spin": (index % 2 ? 1 : -1) * (350 + (index * 29) % 440) + "deg",
      "--size": 6 + (index * 3) % 8 + "px",
      "--delay": (index * 37) % 280 + "ms",
      "--fall-time": 1450 + (index * 53) % 460 + "ms",
    } as CSSProperties,
  };
});
const fireworks = [
  { art: "deco-star-orange", side: -.46, y: .25, size: 38, delay: 50, color: colors[1] },
  { art: "deco-star-coral", side: .46, y: .11, size: 42, delay: 220, color: colors[0] },
  { art: "deco-heart-burst", side: .64, y: .47, size: 30, delay: 430, color: colors[2] },
];
const sparkAngles = Array.from({ length: 8 }, (_, index) => index * 45);
const coinFlights = [
  { offset: -7, delay: 380, arc: -31 },
  { offset: 5, delay: 495, arc: -62 },
  { offset: 0, delay: 610, arc: -44 },
];

export function CelebrationBurst({ mascotRef, coinRef, balanceRef }: {
  mascotRef: RefObject<HTMLDivElement | null>;
  coinRef: RefObject<HTMLSpanElement | null>;
  balanceRef: RefObject<HTMLDivElement | null>;
}) {
  const [positions, setPositions] = useState<{ mascot: DOMRect; coin?: DOMRect; balance?: DOMRect } | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const frame = requestAnimationFrame(() => {
      const mascot = mascotRef.current?.getBoundingClientRect();
      if (!mascot) return;
      setPositions({
        mascot,
        coin: coinRef.current?.getBoundingClientRect(),
        balance: balanceRef.current?.getBoundingClientRect(),
      });
    });
    const timer = window.setTimeout(() => setPositions(null), duration);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [mascotRef, coinRef, balanceRef]);

  if (!positions) return null;
  const { mascot, coin, balance } = positions;
  const center = mascot.left + mascot.width / 2;
  const launch = Math.max(0, mascot.top);

  return (
    <div aria-hidden="true" className={styles.burst}>
      <div className={`${overlay} ${styles.fireworks}`}>
        {fireworks.map(({ art, side, y, size, delay, color }) => (
          <span key={art} className={styles.firework} style={{
            left: center + mascot.width * side,
            top: launch + mascot.height * y,
            "--delay": delay + "ms",
            "--color": color,
          } as CSSProperties}>
            <Image className={styles.fireworkArt} src={withBasePath(`/images/mascot/${art}.jpeg`)}
              width={size} height={size} alt="" />
            {sparkAngles.map((angle, index) => (
              <span key={angle} className={styles.spark} style={{
                "--angle": angle + "deg",
                "--radius": (index % 2 ? 42 : 52) + "px",
              } as CSSProperties} />
            ))}
          </span>
        ))}
      </div>
      <div className={overlay}>
        <div className={styles.launch} style={{ left: center, top: launch }}>
          {confetti.map(({ className, style }, index) => <span key={index} className={className} style={style} />)}
        </div>
        {coin && balance && coinFlights.map(({ offset, delay, arc }) => (
          <span key={delay} className={styles.flyingCoin} style={{
            left: coin.left + coin.width / 2 + offset,
            top: coin.top + coin.height / 2,
            "--dx": balance.left + balance.width / 2 - coin.left - coin.width / 2 - offset + "px",
            "--dy": balance.top + balance.height / 2 - coin.top - coin.height / 2 + "px",
            "--arc": arc + "px",
            "--delay": delay + "ms",
          } as CSSProperties}><DouceurCoin size={22} /></span>
        ))}
      </div>
    </div>
  );
}

export function CompletionReward({ amount, coinRef }: { amount: number; coinRef: RefObject<HTMLSpanElement | null> }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!amount || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const progress = Math.min(1, Math.max(0, (now - start) / 470));
      setCount(Math.floor(amount * (1 - (1 - progress) ** 2)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [amount]);

  if (!amount) return <p className={styles.replay}>Module déjà récompensé</p>;

  return (
    <div className={`flex max-w-full items-center gap-3 rounded-3xl border-2 border-b-4 border-[#E6B85C] bg-[#FCF4E4] px-6 py-4 text-left shadow-md ${styles.reward}`}>
      <span ref={coinRef} className="size-9 shrink-0"><DouceurCoin size={36} /></span>
      <p className="grid gap-0.5 font-bold leading-tight text-[#80531D]">
        <strong aria-hidden="true" className="text-2xl font-black leading-none text-[#B87D28] tabular-nums">
          <span className="motion-reduce:hidden">+{count}</span>
          <span className="hidden motion-reduce:inline">+{amount}</span>
        </strong>
        <span role="status"><span className="sr-only">+{amount} </span>pièces gagnées !</span>
      </p>
    </div>
  );
}
