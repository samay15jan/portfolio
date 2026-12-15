// Project gallery data (ported verbatim from the original page)
export const PROJECTS = [
  {
    "t": "CampusQuest",
    "s": "GIS · Game systems",
    "d": "A campus game where you solve riddles, explore, and claim places with your team.",
    "x": "25%",
    "y": "28%",
    "st": "React 19, MapLibre GL, Node.js, Fastify, PostgreSQL, TensorFlow",
    "what": "Players solve daily riddles to earn resonators and claim real-world portals. GPS checks and photo matching help confirm each claim.",
    "why": "Brings a live map, game rules, and photo checks together for a campus-wide game.",
    "hi": "Firebase sign-in · PostgreSQL · GPS and photo checks · installable web app",
    "img": "",
    "l": [
      [
        "Repository",
        "https://github.com/samay15jan/CampusQuest"
      ]
    ]
  },
  {
    "t": "VPNLens",
    "s": "Cloud · VPN tests",
    "d": "A tool for setting up cloud VPNs and seeing how well they work.",
    "x": "44%",
    "y": "41%",
    "st": "React, Node.js, SQLite, WireGuard, Headscale, Docker, OCI",
    "what": "Sets up VPNs, runs traffic tests, collects results, and shares them. Tests run on a separate machine so setup work does not affect the results.",
    "why": "Makes it easy to run the same network test again without setting everything up by hand.",
    "hi": "iperf3 + ICMP · CPU and memory tracking · shareable run URLs · GitHub Actions",
    "img": "https://raw.githubusercontent.com/samay15jan/VPNLens/main/assets/workflow.png",
    "l": [
      [
        "Repository",
        "https://github.com/samay15jan/VPNLens"
      ]
    ]
  },
  {
    "t": "Sparklines",
    "s": "Music · Web + TUI",
    "d": "A music player for the web and the terminal.",
    "x": "63%",
    "y": "54%",
    "st": "JavaScript, React, Node.js, MongoDB",
    "what": "Search songs and albums, make playlists, and stream music in the web player. There is also a terminal player in the sparklines-tui npm package.",
    "why": "I wanted the same music player to work in a browser and in the terminal.",
    "hi": "Music discovery · Playlists · Web player · Terminal UI",
    "img": "",
    "l": [
      [
        "Repository",
        "https://github.com/samay15jan/Sparklines"
      ]
    ]
  },
  {
    "t": "HeimOS",
    "s": "Linux · Installer",
    "d": "A quick way to install and set up Arch Linux.",
    "x": "82%",
    "y": "67%",
    "st": "Arch Linux, Bash, i3wm, Shell automation",
    "what": "An Arch Linux installer with a light desktop setup and ready-to-use ISO files.",
    "why": "Makes it easier to repeat my Arch setup and change it to suit me.",
    "hi": "Arch install script · i3wm setup · bootable ISO · ~300 MiB idle memory",
    "img": "https://raw.githubusercontent.com/samay15jan/HeimOS/main/preview.png",
    "l": [
      [
        "Repository",
        "https://github.com/samay15jan/HeimOS"
      ]
    ]
  },
  {
    "t": "Plant",
    "s": "Linux · Desktop theming",
    "d": "A LightDM login theme with an interactive 3D plant.",
    "x": "41%",
    "y": "32%",
    "st": "Vanilla JavaScript, Three.js, LightDM WebKit2",
    "what": "A Linux login screen with user and session choices, a power menu, keyboard controls, and an interactive 3D plant.",
    "why": "I wanted my Linux login screen to feel more personal.",
    "hi": "AUR package · Customizable appearance · 3D interaction",
    "img": "https://raw.githubusercontent.com/samay15jan/lightdm-webkit2-theme-plant/master/plant.png",
    "l": [
      [
        "Repository",
        "https://github.com/samay15jan/lightdm-webkit2-theme-plant"
      ]
    ]
  },
  {
    "t": "BingeLord",
    "s": "Web · Entertainment",
    "d": "A place to find movies and shows, see details, and save a watchlist.",
    "x": "60%",
    "y": "45%",
    "st": "React, Tailwind CSS, Node.js, Express, Firebase, TMDB",
    "what": "Looks up movies and shows on TMDB. You can watch trailers, check the cast and ratings, sign in, stream, and save a watchlist.",
    "why": "I built it to learn how to connect a film database with user accounts and watchlists.",
    "hi": "Real-time search · Firebase watchlists · Responsive UI",
    "img": "https://raw.githubusercontent.com/samay15jan/BingeLord/main/src/assets/bingeLord.png",
    "l": [
      [
        "Live preview",
        "https://bingelord.samay15jan.xyz"
      ],
      [
        "Repository",
        "https://github.com/samay15jan/BingeLord"
      ]
    ]
  },
  {
    "t": "Intervals GRUB Theme",
    "s": "Linux · Boot theming",
    "d": "A GRUB theme with window and sidebar layouts.",
    "x": "57%",
    "y": "36%",
    "st": "Bash, GRUB, ImageMagick, Pywal",
    "what": "An installer for a GRUB theme with two layouts, several screen sizes, custom backgrounds, and Pywal support.",
    "why": "Lets you customize the screen you see when your computer starts, and makes the theme easy to install or remove.",
    "hi": "Resolution variants · Custom wallpaper · Install / uninstall options",
    "img": "https://raw.githubusercontent.com/samay15jan/Intervals-grub-theme/main/backgrounds/previews/preview-window.jpg",
    "l": [
      [
        "Repository",
        "https://github.com/samay15jan/Intervals-grub-theme"
      ]
    ]
  },
  {
    "t": "Altux",
    "s": "iOS · Build automation",
    "d": "A demo that builds unsigned iOS apps with GitHub Actions, without a Mac.",
    "x": "76%",
    "y": "49%",
    "st": "React Native, Expo, GitHub Actions, xcodebuild",
    "what": "Includes an Expo app and a GitHub Actions workflow that builds an unsigned iOS app file using GitHub’s Mac runners.",
    "why": "I wanted to see if you could build an iOS app without owning a Mac.",
    "hi": "Unsigned iOS builds · GitHub Actions · Demo project",
    "img": "",
    "l": [
      [
        "Repository",
        "https://github.com/samay15jan/Altux"
      ]
    ]
  },
  {
    "t": "Porsche Replicant",
    "s": "Web · Car configurator",
    "d": "A recreation of Porsche’s site for browsing and configuring cars.",
    "x": "35%",
    "y": "62%",
    "st": "React, Redux, Tailwind CSS, styled-components",
    "what": "Browse six cars, filter by their features, change the options, and compare two cars with live price updates.",
    "why": "I built this to practice making a car configurator that is easy to use.",
    "hi": "Model filters · Live configuration pricing · Side-by-side comparison",
    "img": "",
    "l": [
      [
        "Live preview",
        "https://porsche-replicant.web.app"
      ],
      [
        "Repository",
        "https://github.com/samay15jan/Porsche-Replicant"
      ]
    ]
  },
  {
    "t": "Quantum Quest",
    "s": "Web · Productivity",
    "d": "A task list that updates as you use it, built with React and Firebase.",
    "x": "54%",
    "y": "75%",
    "st": "React, Tailwind CSS, Firebase Authentication, Realtime Database",
    "what": "Sign in with Google, add and edit tasks, track progress, use dark mode, or install it as an app.",
    "why": "I made it to learn how Firebase handles sign-in and keeps app data in sync.",
    "hi": "Real-time tasks · Google sign-in · Dark mode · PWA",
    "img": "https://raw.githubusercontent.com/samay15jan/QuantumQuest/main/src/images/demo.png",
    "l": [
      [
        "Repository",
        "https://github.com/samay15jan/QuantumQuest"
      ]
    ]
  },
  {
    "t": "ThoughtScape",
    "s": "Web · Journaling",
    "d": "A private journal with optional AI replies and a few extras.",
    "x": "73%",
    "y": "40%",
    "st": "JavaScript, Tailwind CSS, Firebase, Cloudflare AI, IndexedDB",
    "what": "Write private journal entries, get optional AI replies, and use the app offline. It also has a 360° lounge, chat, and book suggestions.",
    "why": "A journal with a few extra ways to reflect and find things to read.",
    "hi": "Firestore · Cloudflare AI Workers · Matterport 360° · Offline journal access",
    "img": "https://raw.githubusercontent.com/samay15jan/ThoughtScape/main/assets/images/screenshot-1.png",
    "l": [
      [
        "Repository",
        "https://github.com/samay15jan/ThoughtScape"
      ]
    ]
  },
  {
    "t": "Firebase Email Handler",
    "s": "Backend · Developer tooling",
    "d": "A Node.js tool for Firebase sign-in emails.",
    "x": "32%",
    "y": "53%",
    "st": "Node.js, Express.js, Firebase, Docker",
    "what": "Handles password resets, email checks, and account recovery. It includes ready-made email pages and a small Express server.",
    "why": "Lets Firebase apps handle these emails without setting up the same flows from scratch.",
    "hi": "Password reset · Email verification · Recovery · Dockerized deployment",
    "img": "",
    "l": [
      [
        "Repository",
        "https://github.com/samay15jan/firebase-email-handler"
      ]
    ]
  }
]
