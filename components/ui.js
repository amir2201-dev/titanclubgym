'use client';
import { useEffect, useRef } from 'react';
import { animate, motion, useInView } from 'motion/react';

export const EASE = [0.16, 1, 0.3, 1];

export function Reveal({ children, delay = 0, y = 24, className, as = 'div', ...rest }) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-12% 0px' }}
      transition={{ duration: 0.55, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

// Titre de section : numéro, grand titre qui monte mot par mot, petit texte.
export function SectionHead({ no, title, accent, note }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, margin: '-8% 0px' });
  const words = [...title.split(' ').map((w) => [w, false]), ...(accent ? accent.split(' ').map((w) => [w, true]) : [])];
  return (
    <header className="sec-head">
      <Reveal className="sec-no" y={12}>
        <i />{no}
      </Reveal>
      <h2 ref={ref} aria-label={`${title} ${accent || ''}`}>
        {words.map(([w, acc], i) => (
          <span className="mask" key={i} aria-hidden>
            <motion.span
              className={acc ? 'acc' : undefined}
              initial={{ y: '110%' }}
              animate={{ y: seen ? 0 : '110%' }}
              transition={{ duration: 0.65, ease: EASE, delay: i * 0.05 }}
            >
              {w}
            </motion.span>
          </span>
        ))}
      </h2>
      {note && <Reveal as="p" delay={0.2} y={14}>{note}</Reveal>}
    </header>
  );
}

export function CountUp({ to, duration = 0.9 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, {
      duration,
      ease: EASE,
      onUpdate: (v) => { if (ref.current) ref.current.textContent = Math.round(v); },
    });
    return () => c.stop();
  }, [inView, to, duration]);
  return <span ref={ref}>{to}</span>;
}

// Carte avec un halo vert qui suit la souris.
export function Spot({ children, className = '', ...rest }) {
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <div className={`spot ${className}`} onPointerMove={move} {...rest}>
      {children}
    </div>
  );
}

export const IconWa = (p) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden {...p}>
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-2-1.2 7.400 7.400 0 0 1-1.400-1.700c-.1-.200 0-.400.100-.500l.400-.400.200-.400a.500.500 0 0 0 0-.400l-.800-1.800c-.200-.500-.400-.400-.600-.400h-.500a.900.900 0 0 0-.700.300 2.800 2.800 0 0 0-.900 2.100 4.900 4.900 0 0 0 1 2.600 11.200 11.200 0 0 0 4.300 3.800c.600.300 1.100.400 1.400.500a3.400 3.400 0 0 0 1.600.1 2.600 2.600 0 0 0 1.700-1.200 2.100 2.100 0 0 0 .100-1.200c-.100-.100-.200-.200-.500-.300Z" />
  </svg>
);

export const IconArrow = (p) => (
  <svg className="fleche" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const IconPhone = (p) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>
    <path d="M22 16.9v3a2 2 0 0 1-2.200 2 19.800 19.800 0 0 1-8.600-3.100 19.500 19.500 0 0 1-6-6A19.800 19.800 0 0 1 2.100 4.200 2 2 0 0 1 4.100 2h3a2 2 0 0 1 2 1.700c.100 1 .400 1.900.700 2.800a2 2 0 0 1-.500 2.100L8.100 9.900a16 16 0 0 0 6 6l1.300-1.300a2 2 0 0 1 2.100-.400c.900.300 1.800.600 2.800.700a2 2 0 0 1 1.700 2Z" />
  </svg>
);

export const IconPin = (p) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />
  </svg>
);

export const IconInsta = (p) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>
    <rect x="3" y="3" width="18" height="18" rx="5.2" /><circle cx="12" cy="12" r="4.1" /><circle cx="17.3" cy="6.7" r=".6" fill="currentColor" />
  </svg>
);

export const IconFb = (p) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden {...p}>
    <path d="M22 12a10 10 0 1 0-11.560 9.880v-6.990H7.900V12h2.540V9.800c0-2.510 1.490-3.890 3.780-3.890 1.090 0 2.240.190 2.240.190v2.460h-1.260c-1.240 0-1.630.770-1.630 1.560V12h2.770l-.440 2.890h-2.330v6.990A10 10 0 0 0 22 12Z" />
  </svg>
);
