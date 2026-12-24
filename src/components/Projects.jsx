import AirframeDemo from './demos/AirframeDemo.jsx'
import LoanDemo from './demos/LoanDemo.jsx'
import SignDemo from './demos/SignDemo.jsx'
import ProjectCard from './ProjectCard.jsx'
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
        <p>My main project first, then two with a small working piece of the idea to try.</p>
      </SectionHead>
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
        <ProjectCard title="CampusPulse" stack={['React', 'Tailwind CSS', 'Supabase', 'Capacitor', 'Android']} demo={<LoanDemo />}>
          <p>
            A student manager for the web and Android. It tracks attendance, sets up daily tasks, and
            nets out what you and your friends owe each other, along with reports of the data.
          </p>
        </ProjectCard>
        <ProjectCard delay={0.12} title="Def-Space Engineering Exploration" stack={['Aircraft design', 'Drone design', 'Helicopter design']} demo={<AirframeDemo />}>
          <p>
            Technical project work on how three kinds of flying machine are designed: aircraft,
            advanced drones and helicopters.
          </p>
        </ProjectCard>
      </div>
    </section>
  )
}
