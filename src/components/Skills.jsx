import { ChartSpline, Cpu } from 'lucide-react'
import {
  SiArduino, SiAutocad, SiCapacitor, SiCss, SiDassaultsystemes, SiEspressif, SiGithub, SiHtml5, SiJavascript, SiNumpy,
  SiPython, SiRaspberrypi, SiReact, SiStmicroelectronics, SiSupabase, SiTailwindcss, SiTensorflow,
} from 'react-icons/si'
import Reveal from './Reveal.jsx'
import { SkillTracks } from './SectionArt.jsx'
import SectionHead from './SectionHead.jsx'

// Light brand colours are darkened so they read on paper.
const rows = [
  [
    { name: 'HTML', Icon: SiHtml5, color: '#c44a16' },
    { name: 'CSS', Icon: SiCss, color: '#663399' },
    { name: 'JavaScript', Icon: SiJavascript, color: '#8a6d00' },
    { name: 'Tailwind CSS', Icon: SiTailwindcss, color: '#0e7490' },
    { name: 'React', Icon: SiReact, color: '#087ea4' },
    { name: 'Supabase', Icon: SiSupabase, color: '#1f7a50' },
  ],
  [
    { name: 'CST Studio Suite', Icon: SiDassaultsystemes, color: '#005386' },
    { name: 'VLSI', Icon: Cpu, color: '#1a3352' },
    { name: 'ESP32', Icon: SiEspressif, color: '#c8321f' },
    { name: 'Arduino IDE', Icon: SiArduino, color: '#00797d', large: true },
    { name: 'STM32', Icon: SiStmicroelectronics, color: '#03234b' },
    { name: 'Raspberry Pi', Icon: SiRaspberrypi, color: '#a8123e' },
    { name: 'AutoCAD', Icon: SiAutocad, color: '#c2303b' },
  ],
  [
    { name: 'Python', Icon: SiPython, color: '#2f6a9c' },
    { name: 'NumPy', Icon: SiNumpy, color: '#3a6ea5' },
    { name: 'Matplotlib', Icon: ChartSpline, color: '#a8591a' },
    { name: 'TensorFlow/Keras', Icon: SiTensorflow, color: '#b85a00' },
    { name: 'Capacitor', Icon: SiCapacitor, color: '#1c6fb8' },
    { name: 'GitHub', Icon: SiGithub, color: '#191815' },
  ],
]

export default function Skills() {
  return (
    <section className="section wrap" id="skills">
      <SkillTracks />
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
