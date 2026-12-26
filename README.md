# Five-State Process Scheduler Simulator

![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap-4.4-7952B3?logo=bootstrap&logoColor=white)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Live demo](https://img.shields.io/badge/live-demo-2ea44f)](https://is412-process-scheduler.vercel.app)

🔗 **Live demo:** https://is412-process-scheduler.vercel.app

![Process scheduler simulator running three processes](docs/assets/demo.jpg)

A 100% static, browser-based operating system process scheduler that simulates the **five-state process lifecycle** (`New`, `Ready`, `Running`, `Blocked`, `Terminated`) using priority-ordered linked-list queues, a fixed 5-cycle CPU quantum, and priority demotion to prevent starvation. Process Control Blocks (PCBs) are generated and tracked entirely in memory while the browser animates live state transitions across process cards, with no backend or build step required.

> University coursework — UNAH IS-412 Operating Systems I (2020).
>
> The original PHP backend version is preserved in the git history.

## Overview

In an operating system kernel, the process manager multiplexes CPU time across competing processes while tracking each process's state, priority, and blocking I/O events. This simulator models that lifecycle interactively for up to **10 concurrent processes**:

- The user specifies how many CPU cycles (`41`–`999`) each process needs.
- Client-side JavaScript (`js/procesos.js`) creates a Process Control Block (PCB), assigns a random priority (`1`–`3`) and optional blocking event (I/O or Hard Disk), and stores it in memory.
- In the browser, five custom priority-ordered `LinkedList` structures drive the simulation in 3-second ticks, moving processes across the five states and updating color-coded cards and inline progress bars in real time.

## Features

- **Priority-based time-sliced scheduling**: processes enter the `Ready` (`Listo`) queue ordered by priority (`1` = highest, `3` = lowest, FIFO within the same priority) and execute in fixed **5-cycle CPU quanta**.
- **Anti-starvation priority demotion**: if the same process executes for **3 consecutive segments** and is not already at the lowest priority, its priority is automatically lowered (`Prioridad++`) so other ready processes can advance.
- **Five-state ADT queues**: dedicated singly linked lists (`Nuevo`, `Listo`, `Ejecutando`, `Bloqueado`, `Finalizado`) implemented from scratch in `js/controlador.js`.
- **Simulated blocking events**: processes randomly trigger no block, an **I/O block (13 cycles)**, or a **Hard Disk block (27 cycles)** at a generated blocking instruction, counting down wait cycles before returning to `Ready`.
- **Static client-side PCB generation**: `js/procesos.js` creates each PCB in memory, and `js/controlador.js` tracks the active batch in an in-memory array that resets when a run finishes.
- **Live visual state board**: Bootstrap 4 cards display each process's current instruction counter (`Id`), numeric state, priority, total cycles, blocking instruction, and event type, with color coding (`White` = New, `Yellow` = Ready, `Green` = Running, `Red` = Blocked, `Dark` = Terminated) and animated progress bars.
- **Input and capacity guards**: validates cycle counts (`41`–`999`) and enforces the 1–10 process limit before enabling the simulation.

## Architecture

The entire simulator runs client-side in the browser with no server dependencies: `js/procesos.js` generates PCBs and `js/controlador.js` manages the in-memory process list, scheduling loop, linked-list queues, and DOM animations.

```mermaid
flowchart LR
    UI["Browser UI (index.html)<br/>Cycle input (41-999) + Process cards"]
    GEN["PCB Generator (js/procesos.js)<br/>generarProceso() (random priority & event)"]
    STORE[("In-memory process list<br/>(js/controlador.js)")]

    subgraph SCHED["Client-Side 5-State Scheduler (js/controlador.js)"]
        NEW["Nuevo (0)<br/>Priority LinkedList"]
        RDY["Listo (1)<br/>Priority-ordered Ready queue"]
        RUN["Ejecutando (2)<br/>5-cycle quantum + 3-slice aging"]
        BLK["Bloqueado (3)<br/>I/O (13 cycles) / Disk (27 cycles)"]
        FIN["Finalizado (4)<br/>Completed processes"]
    end

    UI -->|"ciclosUsar"| GEN
    GEN --> STORE
    GEN -->|"PCB object"| NEW
    NEW -->|"Start simulation"| RDY
    RDY -->|"Dispatch (priority 1-3)"| RUN
    RUN -->|"Quantum elapsed"| RDY
    RUN -->|"Hits blocking instruction"| BLK
    BLK -->|"Wait cycles complete"| RDY
    RUN -->|"All instructions done"| FIN
    SCHED -->|"Live state colors & progress bars"| UI
    FIN -->|"Finish button (clear)"| STORE
```

| Component | Responsibility |
|---|---|
| `index.html` | Responsive controls panel (cycle input, Add/Start/Finish actions, state color legend) and Bootstrap card grid (`#procesos-cards`). |
| `js/procesos.js` | Pure PCB generator (`generarProceso`) that computes sequential base IDs (`1000`, `2000`, …), random priority (`1`–`3`), blocking event (`0`–`2`), and blocking instruction (`1` to `N - 30`). |
| `js/controlador.js` | Custom priority `LinkedList` ADT, input validation, in-memory process list, 3-second simulation loop (`Simular`), 5-cycle quantum stepping, 3-slice priority demotion (`ProcesosEjecutados`), and progress-bar animations. |
| `css/style.css` | Desktop sidebar and mobile stacked layout, state colors, and progress-bar styling. |

## Process encoding and simulation rules

The coursework specification models each Process Control Block with 6 fields separated by `/` (and processes separated by `;`), which the web app represents as matching object keys in memory:

| Width | Field | Notes |
|---|---|---|
| 4 | Process ID | Starts at `1000`, `2000`, … (`N * 1000`) and increments as cycles execute |
| 1 | Process state | `0` = New, `1` = Ready, `2` = Running, `3` = Blocked, `4` = Terminated |
| 1 | Priority | `1` (highest), `2` (medium), `3` (lowest) |
| 3 | Instruction count | Total CPU cycles requested by the user (`41`–`999`) |
| 3 | Blocking instruction | Instruction index where the process blocks (`0` if no event) |
| 1 | Blocking event | Course spec: `3` = I/O (`13` cycles), `5` = Hard Disk (`27` cycles) |

Example PCB string from the specification:

```text
1001/0/1/84/52/5;
```

| Value | Meaning |
|---|---|
| `1001` | Process ID |
| `0` | Initial state (`New`) |
| `1` | Highest priority |
| `84` | Total instructions (CPU cycles) |
| `52` | Instruction at which the process blocks |
| `5` | Blocking event (`Hard Disk`, 27-cycle wait) |

> **Implementation note:** `generarProceso()` in `js/procesos.js` produces the event index (`0`, `1`, or `2`), which `js/controlador.js` maps directly to `0` = None, `1` = I/O (`13` cycles), and `2` = Hard Disk (`27` cycles).

## Tech stack

| Layer | Technology |
|---|---|
| Frontend markup & layout | HTML5, CSS3, Bootstrap 4.4.1, Animate.css 3.7.2 |
| Client-side scheduler & DOM | Vanilla JavaScript (ES6) |
| State storage | In-memory JavaScript arrays and custom `LinkedList` ADTs |
| Testing | Node.js built-in test runner (`node --test`) |

## Getting started

### Prerequisites

- A modern web browser
- *(Optional)* Node.js if you want to serve the directory with `npx serve .` or run the unit tests

### Run locally

```bash
git clone https://github.com/benedetto597/IS412-1900-Sistemas-Operativos-I.git
cd IS412-1900-Sistemas-Operativos-I
npx serve .
```

Alternatively, open `index.html` directly in your browser — no build step or backend server is required.

Run the tests (Node 24, nothing to install): `npm test`.

### Usage

1. Open the local URL printed by `npx serve .` (or open `index.html` directly) in your browser.
2. Enter a CPU cycle count between **41** and **999** and click **Agregar Proceso** (repeat for **1 to 10 processes**).
3. Click **Empezar** to move all `New` processes into the priority-ordered `Ready` queue and start the 5-cycle quantum simulation.
4. Watch each process card transition across states (`Ready` → `Running` → `Blocked` → `Terminated`) with live progress bars and priority adjustments.
5. Once every process reaches `Finalizado`, click **Finalizar** to reset the UI, clear the linked lists, and clear the in-memory process list.

## Project structure

```text
IS412-1900-Sistemas-Operativos-I/
├── index.html               # Single-page simulator UI, controls, and state legend
├── css/
│   ├── bootstrap.min.css    # Bootstrap 4.4.1 stylesheet
│   └── style.css            # Responsive sidebar layout, state colors, and progress-bar styling
├── js/
│   ├── procesos.js          # Pure client-side PCB generator (browser + Node)
│   ├── controlador.js       # 5-state LinkedList ADTs, scheduler loop, and UI updates
│   ├── jquery.min.js        # Legacy vendor file (no longer loaded)
│   └── bootstrap.min.js     # Legacy vendor file (no longer loaded)
├── img/
│   └── favicon.png          # Page favicon
├── tests/
│   └── procesos.test.cjs    # Automated tests for PCB generation and static integrity
├── .vercelignore            # Excludes tests, editor, CI and npm config from static deploys
└── LICENSE                  # MIT license
```

## Roadmap

- Add a live Gantt chart timeline and summary metrics (turnaround time, waiting time, CPU utilization) at the end of each run.
- Support selectable scheduling algorithms (FCFS, SJF, Round-Robin, and Priority) so runs can be compared side by side.
- Extract the `LinkedList` and scheduler state machine into testable modules with automated unit tests.

## License

[MIT](LICENSE) © 2020 Edgar Benedetto
