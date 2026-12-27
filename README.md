B.Tech CSE Study Portal (Sem I & II · NEP 2024–25)

An interactive Curriculum, Visual Lab & AI Study Hub for First Year B.Tech (CSE / IT / CT / AI&ML / DS / Cyber Security) students following the NEP 2024–25 framework.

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

btech-cse-portal/
├── index.html      # Main single-file frontend (HTML, Tailwind CSS, JS, Visual Labs)
├── api/
│   └── ai.js       # Vercel Serverless Function (Gemini 2.5 Flash proxy)
├── vercel.json     # Vercel routing & API rewrite configuration
├── package.json    # Project metadata ("type": "module")
└── README.md       # Documentation
