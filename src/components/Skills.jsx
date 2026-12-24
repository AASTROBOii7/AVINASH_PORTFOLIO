import { ChartSpline, Cpu } from 'lucide-react'
import {
  SiArduino, SiAutocad, SiCapacitor, SiCss, SiDassaultsystemes, SiEspressif, SiGithub, SiHtml5, SiJavascript, SiNumpy,
  SiPython, SiRaspberrypi, SiReact, SiStmicroelectronics, SiSupabase, SiTailwindcss, SiTensorflow,
} from 'react-icons/si'
import Reveal from './Reveal.jsx'
import SectionHead from './SectionHead.jsx'

// Very dark brand colours are lightened a little so they read on black.
const rows = [
  [
    { name: 'HTML', Icon: SiHtml5, color: '#e96228' },
    { name: 'CSS', Icon: SiCss, color: '#a56de2' },
    { name: 'JavaScript', Icon: SiJavascript, color: '#f7df1e' },
    { name: 'Tailwind CSS', Icon: SiTailwindcss, color: '#38bdf8' },
    { name: 'React', Icon: SiReact, color: '#61dafb' },
    { name: 'Supabase', Icon: SiSupabase, color: '#3fcf8e' },
  ],
  [
    { name: 'CST Studio Suite', Icon: SiDassaultsystemes, color: '#4aa8d8' },
    { name: 'VLSI', Icon: Cpu, color: '#a78bfa' },
    { name: 'ESP32', Icon: SiEspressif, color: '#f0483f' },
    { name: 'Arduino IDE', Icon: SiArduino, color: '#14b0b6', large: true },
    { name: 'STM32', Icon: SiStmicroelectronics, color: '#3cb4e6' },
    { name: 'Raspberry Pi', Icon: SiRaspberrypi, color: '#e0406f' },
    { name: 'AutoCAD', Icon: SiAutocad, color: '#f0525f' },
  ],
  [
    { name: 'Python', Icon: SiPython, color: '#5a9fd4' },
    { name: 'NumPy', Icon: SiNumpy, color: '#5fa8e0' },
    { name: 'Matplotlib', Icon: ChartSpline, color: '#f2a65a' },
    { name: 'TensorFlow/Keras', Icon: SiTensorflow, color: '#ff8a1f' },
    { name: 'Capacitor', Icon: SiCapacitor, color: '#53b9ff' },
    { name: 'GitHub', Icon: SiGithub, color: '#f4f4f6' },
  ],
]

export default function Skills() {
  return (
    <section className="section wrap" id="skills">
      <SectionHead index="04" label="Skills & Tools" title="Skills & Tools" accent="Tools" />
      <div className="bubbles">
        {rows.map((row, r) => (
          <Reveal key={row[0].name} delay={r * 0.1}>
            <ul className={row.length === 7 ? 'bubble-row bubble-row-mid' : 'bubble-row'}>
              {row.map(({ name, Icon, color, large }, i) => (
                <li key={name} className={large ? 'bubble bubble-large' : 'bubble'} style={{ '--brand': color, '--drift': `${-(r * 7 + i) * 1.3}s` }}>
                  <span className="bubble-disc"><Icon aria-hidden="true" /></span>
                  <span className="bubble-name">{name.replace('/', '/\u200b')}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
