RTMNU B.Tech CSE Portal (Sem I & II · NEP 2024–25)

An interactive Curriculum, Visual Lab & AI Study Hub for Rashtrasant Tukadoji Maharaj Nagpur University (RTMNU) B.Tech First Year (CSE / IT / CT / AI&ML / DS / Cyber Security) students.

Built with a warm alabaster & soft amber editorial aesthetic, zero-build frontend, local Markdown notes workspace, and a secure Gemini AI serverless backend powered by Vercel.

✨ Features

Complete Sem I & II Syllabus: Organized by category (BSC, ESC, PCC, VSC/SEC, AEC/IKS, CC), credits, teaching hours, and SEE/CIE exam schemes.

Interactive Visual Lab (12 Subject Simulations):

C Programming: Binary Search & Bubble Sort Visualizer

BEE: Logic Gates & Live Truth Table Simulator

Chemistry: Beer-Lambert Law Spectrophotometer

Web Design: CSS Flexbox & Box Model Playground

Communication Skills: Interactive Communication Cycle & Barriers

Applied Algebra: 2D Matrix Transformation & Eigenvalue Explorer

Physics: Optical Fiber Total Internal Reflection (TIR) & NA Calculator

MFCS: Fuzzy Set Triangular Membership Function Plotter

Python: List Slicing [start:stop:step] Visualizer

CAO: CPU Instruction Cycle & Cache Hit/Miss Tracer

Linux (SEC): Mini Browser Terminal Sandbox

IKS: Ancient Indian Mathematics Timeline

Notes Workspace & Progress Tracking:

Mark units as Completed, In Progress, or Revision Needed.

Write and preview Markdown notes per unit (auto-saved to localStorage).

Export / Import full JSON backups anytime.

Gemini AI Study Assistant (via /api/ai):

Generate 7-Mark Notes, Explain Simply (ELI5), and 5-Q Quiz / Viva directly inside any unit's notes drawer.

Floating Ask AI Tutor for quick follow-up doubts on any subject.

📁 Project Structure

rtmnu-cse-portal/
├── index.html      # Main single-file frontend (HTML, Tailwind CSS, JS, Visual Labs)
├── api/
│   └── ai.js       # Vercel Serverless Function (Gemini 2.5 Flash proxy)
├── vercel.json     # Vercel routing & API rewrite configuration
├── package.json    # Project metadata ("type": "module")
└── README.md       # Documentation


🚀 Deploy on Vercel

Fork or clone this repository:

git clone https://github.com/rohan-kakde/rtmnu-cse-portal.git


Go to vercel.com → Add New Project → import rohan-kakde/rtmnu-cse-portal.

Keep Framework Preset as Other.

Expand Environment Variables and add:

Key: GEMINI_API_KEY

Value: (Your Gemini API key from Google AI Studio)

Click Deploy.

Note: Your API key is never exposed in the frontend or GitHub repository. All AI requests are securely routed through the api/ai.js serverless function using process.env.GEMINI_API_KEY.

🛠️ Built With

HTML5, CSS3 & Vanilla JavaScript

Tailwind CSS (CDN)

HTML5 Canvas (for interactive physics, math, and algorithm animations)

Vercel Serverless Functions + Gemini 2.5 Flash API

📄 License

Open for educational use by RTMNU B.Tech students.
