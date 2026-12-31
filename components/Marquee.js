'use client';
import { useRef } from 'react';
import { motion, useAnimationFrame, useInView, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from 'motion/react';
import { DISCIPLINES } from '@/lib/data';
import { useT } from '@/lib/i18n';

const wrap = (min, max, v) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

function Row({ items, speed, outline }) {
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(vel, [0, 1000], [0, 4], { clamp: false });
  const x = useTransform(base, (v) => `${wrap(-25, 0, v)}%`);
  const dir = useRef(1);
  const row = useRef(null);
  const { t } = useT();
  const visible = useInView(row, { margin: '100px 0px' });

  useAnimationFrame((_, delta) => {
    if (!visible) return;
    const b = boost.get();
    if (b < 0) dir.current = -1;
    else if (b > 0) dir.current = 1;
    const step = speed * (delta / 1000);
    base.set(base.get() + dir.current * Math.abs(step) * (1 + Math.abs(b)) * Math.sign(speed));
  });

  return (
    <div ref={row} className={`mq-row${outline ? ' outline' : ''}`}>
      <motion.div className="mq-track" style={{ x }}>
        {[0, 1, 2, 3].map((k) => (
          <span key={k} aria-hidden={k > 0}>
            {items.map((d) => (
              <i key={d}>{t(d)}<b /></i>
            ))}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export default function Marquee() {
  const half = Math.ceil(DISCIPLINES.length / 2);
  return (
    <div className="marquee" dir="ltr">
      <Row items={DISCIPLINES.slice(0, half)} speed={-1.6} />
      <Row items={DISCIPLINES.slice(half)} speed={1.6} outline />
    </div>
  );
}
