import AirframeDemo from './demos/AirframeDemo.jsx'
import LoanDemo from './demos/LoanDemo.jsx'
import ParityDemo from './demos/ParityDemo.jsx'
import ProjectCard from './ProjectCard.jsx'
import Reveal from './Reveal.jsx'

export default function Projects() {
  return (
    <section className="section wrap" id="projects">
      <Reveal className="section-head">
        <h2>Projects</h2>
        <p>Each card has a small working piece of the idea behind it. Try them.</p>
      </Reveal>
      <div className="cards">
        <ProjectCard wide title="CampusPulse" stack={['React', 'Tailwind CSS', 'Supabase', 'Capacitor', 'Android']} demo={<LoanDemo />}>
          <p>
            A student manager for the web and Android. It tracks attendance, repeats the tasks that
            repeat, keeps the timetable, and nets out what you and your friends owe each other.
          </p>
        </ProjectCard>
        <ProjectCard title="Network & Signal Lab Suite" stack={['Python', 'TCP sockets', 'NumPy', 'Matplotlib']} demo={<ParityDemo />}>
          <p>
            Lab theory written as Python: TCP echo clients and servers, parity-bit syndrome checks
            over noisy channels, and discrete-time signal plots.
          </p>
        </ProjectCard>
        <ProjectCard title="Def-Space Engineering Exploration" stack={['Aircraft design', 'Drone design', 'Helicopter design']} demo={<AirframeDemo />}>
          <p>
            Technical project work on how three kinds of flying machine are designed: aircraft,
            advanced drones and helicopters.
          </p>
        </ProjectCard>
      </div>
    </section>
  )
}
