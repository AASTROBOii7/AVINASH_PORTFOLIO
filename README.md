<div align="center">

# Galam Sreevenkata Avinash

**Circuits, code and curiosity, turned into things you can use.**

My personal portfolio: electronics, machine learning, web apps and a wing you can fly with your mouse.

[![Live site](https://img.shields.io/badge/Live_site-Visit-5be0f5?style=for-the-badge&labelColor=07070a)](https://aastroboii7.github.io/AVINASH_PORTFOLIO/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-7c83ff?style=for-the-badge&labelColor=07070a)](https://www.linkedin.com/in/galam-sreevenkata-avinash-967431323)
[![Email](https://img.shields.io/badge/Email-Say_hello-a78bfa?style=for-the-badge&labelColor=07070a)](mailto:officialavinashgalam@gmail.com)

![React](https://img.shields.io/badge/React_19-07070a?logo=react&logoColor=61dafb)
![Vite](https://img.shields.io/badge/Vite_8-07070a?logo=vite&logoColor=a78bfa)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-07070a?logo=framer&logoColor=5be0f5)
![CSS](https://img.shields.io/badge/Plain_CSS-07070a?logo=css&logoColor=a56de2)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-07070a?logo=github&logoColor=f4f4f6)

<a href="https://aastroboii7.github.io/AVINASH_PORTFOLIO/">
  <img src="docs/hero.webp" alt="The home page: my name beside a wing with air flowing around it and aerodynamics formulas" width="100%">
</a>

</div>

## About me

I study Electronics and Communication Engineering at **IIIT Kota** and data science at **IIT Madras**. I'm from Bengaluru, and I like taking an idea from the first sketch to something that works.

## Featured project

### Dual-Mode Sign Language Translation System

Translates Indian Sign Language (ISL) to speech in real time, in two ways:

- **Wearable glove:** 10 flex sensors, an MPU6050 IMU, an ESP32 and a Raspberry Pi 3B+ running a Random Forest classifier
- **Webcam:** a lightweight CNN with pyttsx3 text-to-speech

| Glove (10 ISL signs) | CNN on ISL | CNN on ASL | Inference |
| :---: | :---: | :---: | :---: |
| **97.20%** | **99.64%** | **98.55%** | **76.38 ms** |

Built at IIIT Kota under Dr. Vinita Tiwari.

**Also on the site:** CampusPulse, a student manager for web and Android, and Def-Space, an exploration of aircraft, drone and helicopter design.

## A look inside

<table>
  <tr>
    <td width="50%"><img src="docs/projects.webp" alt="The featured project card with an animated hand signing to a speaker"></td>
    <td width="50%"><img src="docs/skills.webp" alt="Nineteen skills shown as floating glass bubbles around Arduino IDE"></td>
  </tr>
  <tr>
    <td align="center"><b>Projects</b> with small interactive demos</td>
    <td align="center"><b>Skills</b> as floating glass bubbles</td>
  </tr>
</table>

## What makes it fun

- **Real airflow.** The lines around the wing are computed as potential flow over a Joukowski airfoil. Move your mouse up or down to change the angle of attack.
- **An animated intro.** A fall through space that opens onto the page. You can skip it or replay it.
- **Demos in the project cards.** Net out loans between friends, switch between flying machines, or watch signs turn into speech.
- **Dates that keep themselves current.** The length of each ongoing role is worked out when the page loads.
- **Works for everyone.** It adapts from small phones to wide screens and respects reduced-motion settings.

## Run it locally

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/AASTROBOii7/AVINASH_PORTFOLIO.git
cd AVINASH_PORTFOLIO
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the build locally |
| `npm run lint` | Checks the code with Oxlint |
| `npm run deploy` | Builds and publishes to GitHub Pages |

<details>
<summary><b>Where things live</b></summary>

```text
src/
├── components/        One file per section
│   ├── demos/         Interactive pieces inside the project cards
│   └── intro/         The opening animation
├── data/site.js       Contact links, education and experience
├── lib/
│   ├── airflow.js     The maths behind the wing
│   ├── dates.js       Role lengths
│   └── spotlight.js   The light that follows the pointer on cards
└── index.css          All the styling
```

- **Education, experience and links:** `src/data/site.js`. Leave out a role's `end` while it is ongoing.
- **Projects, skills and bio:** `Projects.jsx`, `Skills.jsx` and `About.jsx` in `src/components/`.
- **Renaming the repository:** update `base` in `vite.config.js` to match, or the site won't load.

</details>

## Say hello

Working on something that flies, connects or computes? I'd like to hear about it: **officialavinashgalam@gmail.com**
