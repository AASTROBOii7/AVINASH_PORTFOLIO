import AirframeDemo from './demos/AirframeDemo.jsx'
import LoanDemo from './demos/LoanDemo.jsx'
import ScrollDemo from './demos/ScrollDemo.jsx'
import SignDemo from './demos/SignDemo.jsx'
import ProjectCard from './ProjectCard.jsx'
import { Belt } from './SectionArt.jsx'
import SectionHead from './SectionHead.jsx'

const signMetrics = [
  { value: '97.20%', label: 'Glove (10 ISL signs)' },
  { value: '99.64%', label: 'CNN ISL' },
  { value: '98.55%', label: 'CNN ASL' },
  { value: '76.38 ms', label: 'inference' },
]

export default function Projects() {
  return (
    <section className="section wrap" id="projects">
      <SectionHead index="03" label="Projects" title="Things I’ve built and explored" accent="built and explored">
        <p>Circuits, code and curiosity, turned into things you can use.</p>
      </SectionHead>
      <Belt />
      <div className="grid-2 projects-grid">
        <ProjectCard
          wide
          badge="Featured Project"
          title="Dual-Mode Sign Language Translation System"
          metrics={signMetrics}
          demo={<SignDemo />}
          stack={['ESP32', 'Raspberry Pi', 'Random Forest', 'CNN', 'TensorFlow/Keras', 'MPU6050', 'pyttsx3']}
        >
          <p>
            Real-time Indian Sign Language (ISL) to speech translation system built in two modes: a
            wearable glove (10 flex sensors, MPU6050 IMU, ESP32, Raspberry Pi 3B+ running a Random
            Forest classifier) and a webcam-based lightweight CNN with pyttsx3 text-to-speech. Built
            at IIIT Kota under Dr. Vinita Tiwari.
          </p>
        </ProjectCard>
        <ProjectCard
          title="CampusPulse"
          link="https://student-management-seven-psi.vercel.app/"
          stack={['React', 'Tailwind CSS', 'Supabase', 'Capacitor', 'Android']}
          demo={<LoanDemo />}
        >
          <p>
            A student manager for the web and Android. It tracks attendance, sets up daily tasks and
            nets out what you and your friends owe each other, along with reports of the data.
          </p>
        </ProjectCard>
        <ProjectCard delay={0.12} title="Def-Space Engineering Exploration" stack={['Aircraft design', 'Drone design', 'Helicopter design']} demo={<AirframeDemo />}>
          <p>
            Technical project work on how three kinds of flying machine are designed: aircraft,
            advanced drones and helicopters.
          </p>
        </ProjectCard>
        <ProjectCard
          wide
          title="Portfolio Website"
          repo="https://github.com/AASTROBOii7/AVINASH_PORTFOLIO"
          stack={['React', 'Vite', 'Framer Motion', 'CSS', 'GitHub Pages']}
          demo={<ScrollDemo />}
        >
          <p className="below-desktop">
            My corner of the internet and a picture of how I think. I never wanted to pick just one
            thing, so space, flight, circuits and code all live here together, laid out like a
            drafting sheet on warm aged parchment. Turn a 3D Gulfstream G700 by hand and watch the
            airflow bend around it among the physics formulas, browse the projects in an alternating
            bento grid, or dig to the bottom of the travel page for a gem-mining mini-game. The fall
            through space is my curiosity, the jet is my love of flight and every project is
            something you can play with, because I learn best by making things.
          </p>
          <p className="desktop-only">
            My corner of the internet and a picture of how I think. I never wanted to pick just one
            thing, so space, flight, circuits and poetry all live here together. Turn the jet by hand
            and watch the air bend around it, play with every project, then dig to the bottom of the
            travel page to mine for gems. Along the way there is a globe of every place I have stood
            in and a book of my own poems. It is all drawn like a drafting sheet on warm aged paper,
            because I learn best by making things.
          </p>
        </ProjectCard>
      </div>
    </section>
  )
}
