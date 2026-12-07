# Five-State Process Scheduler Simulator

![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript&logoColor=black)
![PHP](https://img.shields.io/badge/PHP-7%2B-777BB4?logo=php&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-4.4-7952B3?logo=bootstrap&logoColor=white)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

A web-based operating system process scheduler that simulates the **five-state process lifecycle** (`New`, `Ready`, `Running`, `Blocked`, `Terminated`) using priority-ordered linked-list queues, a fixed 5-cycle CPU quantum, and priority demotion to prevent starvation. A lightweight PHP backend generates and persists each Process Control Block (PCB) to a flat JSON store while the browser animates live state transitions across process cards.

> University coursework — UNAH IS-412 Operating Systems I (2020).

## Overview

In an operating system kernel, the process manager multiplexes CPU time across competing processes while tracking each process's state, priority, and blocking I/O events. This simulator models that lifecycle interactively for up to **10 concurrent processes**:

- The user specifies how many CPU cycles (`41`–`999`) each process needs.
- A PHP endpoint creates a Process Control Block (`Proceso`), assigns a random priority (`1`–`3`) and optional blocking event (I/O or Hard Disk), and persists it to `procesos.json`.
- In the browser, five custom priority-ordered `LinkedList` structures drive the simulation in 3-second ticks, moving processes across the five states and updating color-coded cards and inline progress bars in real time.

## Features

- **Priority-based time-sliced scheduling**: processes enter the `Ready` (`Listo`) queue ordered by priority (`1` = highest, `3` = lowest, FIFO within the same priority) and execute in fixed **5-cycle CPU quanta**.
- **Anti-starvation priority demotion**: if the same process executes for **3 consecutive segments** and is not already at the lowest priority, its priority is automatically lowered (`Prioridad++`) so other ready processes can advance.
- **Five-state ADT queues**: dedicated singly linked lists (`Nuevo`, `Listo`, `Ejecutando`, `Bloqueado`, `Finalizado`) implemented from scratch in `js/controlador.js`.
- **Simulated blocking events**: processes randomly trigger no block, an **I/O block (13 cycles)**, or a **Hard Disk block (27 cycles)** at a generated blocking instruction, counting down wait cycles before returning to `Ready`.
- **PHP PCB generation and flat-file persistence**: `php/proceso.php` defines the `Proceso` PCB class, `php/generarProceso.php` creates and appends processes to `procesos.json`, and `php/borrarProcesos.php` resets the file when a run finishes.
- **Live visual state board**: Bootstrap 4 cards display each process's current instruction counter (`Id`), numeric state, priority, total cycles, blocking instruction, and event type, with color coding (`White` = New, `Yellow` = Ready, `Green` = Running, `Red` = Blocked, `Dark` = Terminated) and animated progress bars.
- **Input and capacity guards**: validates cycle counts (`41`–`999`) and enforces the 1–10 process limit before enabling the simulation.

## Architecture

The browser owns the scheduling loop, linked-list queues, and DOM animations, while PHP handles PCB creation and flat-file storage in `procesos.json` over jQuery AJAX requests.

```mermaid
flowchart LR
    UI["Browser UI (index.html)<br/>Cycle input (41-999) + Process cards"]
    GEN["POST php/generarProceso.php<br/>Create Proceso PCB (random priority & event)"]
    DEL["GET php/borrarProcesos.php<br/>Reset process list on Finish"]
    STORE[("procesos.json<br/>Flat JSON PCB store")]

    subgraph SCHED["Client-Side 5-State Scheduler (js/controlador.js)"]
        NEW["Nuevo (0)<br/>Priority LinkedList"]
        RDY["Listo (1)<br/>Priority-ordered Ready queue"]
        RUN["Ejecutando (2)<br/>5-cycle quantum + 3-slice aging"]
        BLK["Bloqueado (3)<br/>I/O (13 cycles) / Disk (27 cycles)"]
        FIN["Finalizado (4)<br/>Completed processes"]
    end

    UI -->|"AJAX JSON (ciclosUsar)"| GEN
    GEN --> STORE
    GEN -->|"JSON PCB"| NEW
    NEW -->|"Start simulation"| RDY
    RDY -->|"Dispatch (priority 1-3)"| RUN
    RUN -->|"Quantum elapsed"| RDY
    RUN -->|"Hits blocking instruction"| BLK
    BLK -->|"Wait cycles complete"| RDY
    RUN -->|"All instructions done"| FIN
    SCHED -->|"Live state colors & progress bars"| UI
    FIN -->|"Finish button"| DEL
    DEL --> STORE
```

| Component | Responsibility |
|---|---|
| `index.html` | Sidebar controls (cycle input, Add/Start/Finish actions, state color legend) and the 4-column Bootstrap card grid (`#procesos-cards`). |
| `js/controlador.js` | Custom priority `LinkedList` ADT, input validation, AJAX client, 3-second simulation loop (`Simular`), 5-cycle quantum stepping, 3-slice priority demotion (`ProcesosEjecutados`), and progress-bar animations. |
| `php/proceso.php` | `Proceso` class modeling the Process Control Block (PCB) fields and `escribirProcesos()` JSON writer. |
| `php/generarProceso.php` | Receives `{ "ciclosUsar": N }`, generates sequential base IDs (`1000`, `2000`, …), random priority (`1`–`3`), blocking event, and blocking instruction (`1` to `N - 30`), appends to `procesos.json`, and returns the PCB as JSON. |
| `php/borrarProcesos.php` | Empties `procesos.json` back to `[]` when the user clicks Finish (`Finalizar`). |
| `procesos.json` | Plain-text JSON file persisting the active batch of generated PCBs. |

## Process encoding and simulation rules

The coursework specification models each Process Control Block with 6 fields separated by `/` (and processes separated by `;`), which the web app stores as matching JSON keys in `procesos.json`:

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

> **Implementation note:** In `php/generarProceso.php`, `array_rand([0, 3, 5], 1)` returns the array index (`0`, `1`, or `2`), which `js/controlador.js` maps directly to `0` = None, `1` = I/O (`13` cycles), and `2` = Hard Disk (`27` cycles).

## Tech stack

| Layer | Technology |
|---|---|
| Frontend markup & layout | HTML5, CSS3, Bootstrap 4.4.1, Animate.css 3.7.2 |
| Client-side scheduler & DOM | JavaScript (ES6), jQuery 3.4.1 |
| Backend endpoints | PHP 7+ (built-in server or Apache/XAMPP) |
| Persistence | Flat JSON file (`procesos.json`) |

## Getting started

### Prerequisites

- **PHP 7.0+** (CLI built-in server or a local stack such as XAMPP / Apache)
- A modern web browser

### Run locally

```bash
git clone https://github.com/benedetto597/IS412-1900-Sistemas-Operativos-I.git
cd IS412-1900-Sistemas-Operativos-I
php -S localhost:8000
```

> **Windows (XAMPP):** Alternatively, place the repository inside `htdocs/` and open `http://localhost/IS412-1900-Sistemas-Operativos-I/` with Apache running. Ensure `procesos.json` is writable by the PHP process.

### Usage

1. Open `http://localhost:8000` in your browser.
2. Enter a CPU cycle count between **41** and **999** and click **Agregar Proceso** (repeat for **1 to 10 processes**).
3. Click **Empezar** to move all `New` processes into the priority-ordered `Ready` queue and start the 5-cycle quantum simulation.
4. Watch each process card transition across states (`Ready` → `Running` → `Blocked` → `Terminated`) with live progress bars and priority adjustments.
5. Once every process reaches `Finalizado`, click **Finalizar** to reset the UI, clear the linked lists, and wipe `procesos.json`.

## Project structure

```text
IS412-1900-Sistemas-Operativos-I/
├── index.html               # Single-page simulator UI, controls, and state legend
├── procesos.json            # Flat-file JSON store for generated Process Control Blocks
├── css/
│   ├── bootstrap.min.css    # Bootstrap 4.4.1 stylesheet
│   └── style.css            # Sidebar layout, state colors, and progress-bar styling
├── js/
│   ├── controlador.js       # 5-state LinkedList ADTs, scheduler loop, AJAX, and UI updates
│   ├── jquery.min.js        # jQuery 3.4.1 for AJAX requests
│   └── bootstrap.min.js     # Bundled Bootstrap 4 JS
├── php/
│   ├── proceso.php          # Proceso (PCB) class and JSON file writer
│   ├── generarProceso.php   # POST endpoint to generate and store a new process
│   └── borrarProcesos.php   # GET endpoint to clear procesos.json after simulation
├── img/
│   └── favicon.png          # Page favicon
└── LICENSE                  # MIT license
```

## Roadmap

- Add a live Gantt chart timeline and summary metrics (turnaround time, waiting time, CPU utilization) at the end of each run.
- Support selectable scheduling algorithms (FCFS, SJF, Round-Robin, and Priority) so runs can be compared side by side.
- Map `array_rand` in `php/generarProceso.php` back to the documented event codes (`0`, `3`, `5`) and align the `bootstrap.min.js` script tag in `index.html`.
- Extract the `LinkedList` and scheduler state machine into testable modules with automated unit tests.

## License

[MIT](LICENSE) © 2020 Edgar Benedetto
