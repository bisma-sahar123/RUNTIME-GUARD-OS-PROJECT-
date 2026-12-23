RuntimeGuard — Linux Cgroup Process Monitor & Resource Controller

**RuntimeGuard** is an Operating Systems project designed to demonstrate, monitor, and visualize process management and resource isolation within **Linux Control Groups (`cgroups`)** environments. It combines core OS kernel concepts with a lightweight, interactive web dashboard, backed by a comprehensive technical report and presentation deck.

---

## 📌 Table of Contents
- [Overview](#-overview)
- [Theoretical Background](#-theoretical-background)
- [System Architecture & Workflow](#-system-architecture--workflow)
- [Key Features](#-key-features)
- [Project Structure](#-project-structure)
- [Tech Stack](#-tech-stack)
- [How to Run Locally](#-how-to-run-locally)
- [Documentation & Deliverables](#-documentation--deliverables)
- [Author](#-author)

---

## 📖 Overview

In multi-tasking and containerized operating systems, uncontrolled processes can monopolize system resources (CPU cycles, memory, I/O bandwidth), leading to system starvation, thrashing, or complete crashes. **RuntimeGuard** addresses this Operating Systems challenge by applying **Linux `cgroups`** principles to track active processes, enforce resource boundaries, and provide real-time visibility through a self-contained web interface.

---

## 🧠 Theoretical Background

### 1. Linux Processes & Scheduling
Every running program in Linux executes as a process managed by the kernel's **Process Control Block (`task_struct`)**. Without strict boundaries, a rogue or runaway process (e.g., an infinite loop or memory leak) can starve critical system daemons of CPU time and RAM.

### 2. Control Groups (`cgroups`)
**Control Groups (`cgroups`)** are a Linux kernel feature that organizes processes into hierarchical groups to **limit, account for, and isolate** resource usage:
- **Resource Limiting:** Enforces hard/soft caps on CPU shares, memory limits, and disk I/O so one process group cannot exhaust the host.
- **Prioritization:** Assigns higher CPU or I/O weight to critical groups over background tasks.
- **Accounting:** Tracks exact resource consumption metrics per group for monitoring and auditing.
- **Control:** Enables freezing, resuming, or terminating an entire group of processes together.

### 3. Why Monitoring Matters
Pairing `cgroups` with a dedicated monitoring layer allows system administrators and developers to detect anomalies early, prevent **Out-Of-Memory (OOM)** kills, minimize CPU contention, and maintain predictable system performance—the exact foundational mechanism behind modern container runtimes like **Docker** and **Kubernetes**.

---

## ⚙️ System Architecture & Workflow

1. **Process Detection & Grouping:** Identifies active tasks and maps them to logical monitoring groups.
2. **Resource Tracking:** Observes CPU, memory, and execution status parameters associated with each process group.
3. **Threshold & Policy Awareness:** Highlights resource pressure against configured operating boundaries.
4. **Visualization Layer:** Presents system state cleanly inside the interactive browser dashboard (`OS Project Interface/`).

---

## ✨ Key Features

- **Core OS Concept Implementation:** Built around Linux process lifecycle, scheduling fairness, and `cgroups` resource isolation theory.
- **Interactive Web Dashboard:** Clean, responsive HTML/CSS/JavaScript interface (`index.html`, `style.css`, `script.js`) for exploring monitoring metrics and controls.
- **Zero-Dependency Front-End:** Completely self-contained UI that runs directly in any modern browser without build steps or external frameworks.
- **Academic & Viva Ready:** Accompanied by a structured technical report (`OS_report.pdf`) and presentation slides (`RuntimeGuard.pptx`) explaining design choices and theory.

---

## 📂 Project Structure

```text
OS PROJECT/
├── OS Project Interface/
│   ├── index.html          # Main dashboard UI structure
│   ├── style.css           # Styling and responsive layout
│   └── script.js           # Client-side monitoring & interaction logic
├── OS_report.pdf           # Detailed project report, theory & analysis
├── RuntimeGuard.pptx       # Presentation slides for project defense
└── README.md               # Project documentation
🛠️ Tech Stack
Core OS Concepts: Linux Kernel, Process Management, Control Groups (cgroups), Resource Isolation & Monitoring

Frontend Interface: HTML5, CSS3, Vanilla JavaScript

Documentation: Technical Report (PDF) & Slide Deck (PPTX)

🚀 How to Run Locally
Clone the repository:

Bash
git clone [https://github.com/bisma-sahar123/RUNTIME-GUARD-OS-PROJECT-.git](https://github.com/bisma-sahar123/RUNTIME-GUARD-OS-PROJECT-.git)
Navigate to the interface folder:

Bash
cd "RUNTIME-GUARD-OS-PROJECT-/OS Project Interface"
Launch the dashboard:
Open index.html in any web browser (Chrome, Edge, Firefox).

📄 Documentation & Deliverables
OS_report.pdf — Complete project report covering problem statement, OS theory, architecture, and outcomes.

RuntimeGuard.pptx — Slide deck prepared for project presentation, walkthrough, and oral viva evaluation.

👩‍💻 Author
Bisma Sahar

Bachelor of Science in Information Technology (BS IT — Section 5A)

Bahria University, Islamabad Campus
