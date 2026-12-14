import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { t } from '../i18n'

// Заставка: вещи падают в коробку, коробка закрывается и улетает самолётом
const css = `
.sp *{transform-box:fill-box}
.shirt{animation:drop 0.9s .3s cubic-bezier(.3,1.3,.5,1) both}
.hood{animation:drop 0.9s .8s cubic-bezier(.3,1.3,.5,1) both}
@keyframes drop{from{transform:translateY(-190px);opacity:0}to{transform:translateY(0);opacity:1}}
.fl{transform-origin:0% 50%;animation:openL 0.5s 1.9s ease-in-out both}
.fr{transform-origin:100% 50%;animation:openR 0.5s 1.9s ease-in-out both}
@keyframes openL{from{transform:rotate(-115deg)}to{transform:rotate(0)}}
@keyframes openR{from{transform:rotate(115deg)}to{transform:rotate(0)}}
.fl,.fr{transform:rotate(-115deg)}.fr{transform:rotate(115deg)}
.tape{stroke-dasharray:110;stroke-dashoffset:110;animation:draw .5s 2.4s ease-out forwards}
.label{opacity:0;animation:fade .4s 2.7s forwards}
@keyframes draw{to{stroke-dashoffset:0}}@keyframes fade{to{opacity:1}}
.boxg{animation:ship 1s 3.2s cubic-bezier(.6,0,.9,.4) forwards}
@keyframes ship{to{transform:translate(260px,-120px) scale(.15);opacity:0}}
.plane{opacity:0;animation:fly 1.5s 3.1s cubic-bezier(.4,0,.6,1) forwards}
@keyframes fly{0%{opacity:1;transform:translate(-120px,150px) rotate(-12deg)}100%{opacity:1;transform:translate(560px,-110px) rotate(-12deg)}}
.trail{stroke-dasharray:6 8;opacity:0;animation:tr 1.5s 3.1s forwards}
@keyframes tr{0%{opacity:.8;transform:translate(-120px,150px)}100%{opacity:0;transform:translate(560px,-110px)}}
.bar{transform-origin:0 50%;animation:bar 4.6s linear forwards}
@keyframes bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media (prefers-reduced-motion:reduce){.sp *{animation-duration:.01s!important;animation-delay:0s!important}}`

export default function Splash({ ready }) {
  const [show, setShow] = useState(() => !sessionStorage.getItem('ax_splash'))
  const [min, setMin] = useState(false), [step, setStep] = useState(0)
  useEffect(() => {
    if (!show) return
    const a = setTimeout(() => setStep(1), 1900), b = setTimeout(() => setStep(2), 3100), c = setTimeout(() => setMin(true), 4700)
    return () => { clearTimeout(a); clearTimeout(b); clearTimeout(c) }
  }, [show])
  useEffect(() => { if (show && min && ready) { sessionStorage.setItem('ax_splash', '1'); setShow(false) } }, [show, min, ready])
  const msgs = ['Упаковываем ваши вещи…', 'Запечатываем коробку…', 'Отправляем самолётом…']
  const skip = () => { sessionStorage.setItem('ax_splash', '1'); setShow(false) }
  return (
    <AnimatePresence>{show && (
      <motion.div key="splash" exit={{ opacity: 0, y: -40 }} transition={{ duration: 0.5 }} onClick={skip} className="sp fixed inset-0 z-[100] grid cursor-pointer place-items-center bg-white text-black dark:bg-black dark:text-white">
        <style>{css}</style>
        <div className="w-full max-w-md px-6 text-center">
          <p className="font-display text-5xl tracking-widest">AXSERY</p>
          <svg viewBox="0 0 400 300" className="mx-auto mt-2 w-full overflow-visible" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
            <ellipse cx="200" cy="268" rx="95" ry="9" stroke="none" fill="currentColor" opacity=".12" />
            <path className="trail" d="M-60 235 L120 190" strokeWidth="2" />
            <g className="boxg">
              <path className="shirt" d="M150 175 l22 -18 q16 12 32 0 l22 18 l-12 14 l-10 -6 v44 h-52 v-44 l-10 6 z" fill="currentColor" fillOpacity=".08" />
              <path className="hood" d="M215 170 l18 -14 q14 10 28 0 l18 14 l-10 12 l-8 -5 v40 h-46 v-40 l-8 5 z" fill="currentColor" fillOpacity=".15" transform="rotate(5 238 200)" />
              <rect x="120" y="150" width="160" height="100" rx="4" className="fill-white dark:fill-black" />
              <rect x="120" y="144" width="82" height="9" rx="2" className="fl fill-white dark:fill-black" />
              <rect x="198" y="144" width="82" height="9" rx="2" className="fr fill-white dark:fill-black" />
              <path className="tape" d="M200 144 V212" strokeWidth="9" opacity=".55" />
              <g className="label"><rect x="140" y="222" width="52" height="18" rx="2" /><text x="166" y="235" textAnchor="middle" fontSize="9" fontFamily="serif" fill="currentColor" stroke="none" letterSpacing="1">AXSERY</text></g>
            </g>
            <g className="plane"><path d="M0 0 L46 -14 L18 4 L22 20 L8 8 Z" fill="currentColor" fillOpacity=".15" /><path d="M18 4 L46 -14" /></g>
          </svg>
          <p className="mt-4 h-6 text-sm tracking-wide">{t(msgs[step])}</p>
          <div className="mx-auto mt-3 h-0.5 w-48 overflow-hidden rounded bg-neutral-200 dark:bg-neutral-800"><div className="bar h-full bg-current" /></div>
          <p className="mt-3 text-[11px] text-ash">{t('Нажмите, чтобы пропустить')}</p>
        </div>
      </motion.div>)}</AnimatePresence>
  )
}
