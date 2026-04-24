# banker.algorithm — Deadlock Avoidance Visualizer

An interactive React + Vite app that visualises the **Banker's Algorithm** for deadlock avoidance. Step through the Safety Algorithm iteration-by-iteration, watch the Work vector evolve, and simulate resource requests with the Resource-Request procedure.

## Features

- **Two modes:**
  - **SAFETY** — Find a safe sequence (or detect that none exists).
  - **REQUEST** — Simulate a process requesting resources. Grant only if the new state is still safe (rollback otherwise).
- **Step-through playback** — Play / Pause / Step-forward / Step-back / Restart. Scrub through every iteration of the algorithm.
- **Execution Order bar** — horizontal colour-coded bars showing the safe sequence being built up. Deadlocked processes show as red striped bars.
- **Live Work vector display** — see Work before vs after each iteration, with changed cells highlighted green.
- **Process State diagram** — counts across `PENDING → CHECKING → FINISHED → DEADLOCK`, plus per-process chips.
- **Iteration Trace** — textbook-style trace showing Need, Work, considered processes, and what was picked each round.
- **Request Procedure trace** — the 4 phases of the Resource-Request Algorithm laid out as verifiable cards (Request ≤ Need → Request ≤ Available → Tentative Grant → Safety Check).
- **Configurable** — 1–6 resource types, up to 8 processes, all vectors fully editable.
- **Default example** — the classic Silberschatz textbook problem (5 processes, 3 resources, safe sequence P1 → P3 → P4 → P0 → P2).

## Run it

```bash
npm install
npm run dev
```

Opens on `http://localhost:5173`.

## Build

```bash
npm run build      # outputs to dist/
npm run preview    # preview the production build
npm run lint       # eslint
```

## Project structure

```
src/
├── main.jsx                    # entry
├── App.jsx                     # top-level state + layout
├── App.css                     # all styles
├── index.css                   # global reset + fonts
├── banker.js                   # the algorithms (pure functions)
└── components/
    ├── Header.jsx              # top bar
    ├── Controls.jsx            # mode picker + add/reset buttons
    ├── ResourceInputs.jsx      # # of resource types + available vector
    ├── ProcessTable.jsx        # editable Max / Alloc + computed Need
    ├── RequestForm.jsx         # (request mode) which process requests what
    ├── RequestTrace.jsx        # (request mode) 4-step procedure viz
    ├── ExecutionOrder.jsx      # Gantt-like horizontal safe-sequence bars
    ├── WorkPanel.jsx           # Work vector before vs after current step
    ├── StateFlow.jsx           # PENDING / CHECKING / FINISHED / DEADLOCK
    ├── TraceLog.jsx            # per-iteration textbook-style trace
    └── ResultPanel.jsx         # safe/unsafe banner + summary stats
```

## How Banker's Algorithm works (quick ref)

**Data structures** (for n processes, m resource types):
- `Available[m]` — free instances of each resource
- `Max[n][m]` — max demand each process may ever need
- `Allocation[n][m]` — currently held by each process
- `Need[n][m] = Max - Allocation` — remaining demand

**Safety Algorithm** — is there *any* order in which all processes can finish?
1. Set `Work = Available`, `Finish[i] = false` for all i.
2. Find an i such that `Finish[i] == false` AND `Need[i] <= Work`.
3. If found: `Work += Allocation[i]`, `Finish[i] = true`, go to 2.
4. If every `Finish[i] == true` → safe. Otherwise → unsafe.

**Resource-Request Algorithm** — should we grant `Request[i]` from process i?
1. If `Request[i] > Need[i]` → error (process exceeded its declared max).
2. If `Request[i] > Available` → process must wait.
3. Pretend to grant: `Available -= Request`, `Allocation[i] += Request`, `Need[i] -= Request`.
4. Run Safety Algorithm on the new state. If safe → grant. If unsafe → rollback and make i wait.

All of this is implemented as pure functions in `src/banker.js` — easy to extend or unit-test.

## Default example walkthrough

With the default state:

```
Available = [3, 3, 2]
         Max        Alloc       Need
P0  [7, 5, 3]   [0, 1, 0]   [7, 4, 3]
P1  [3, 2, 2]   [2, 0, 0]   [1, 2, 2]
P2  [9, 0, 2]   [3, 0, 2]   [6, 0, 0]
P3  [2, 2, 2]   [2, 1, 1]   [0, 1, 1]
P4  [4, 3, 3]   [0, 0, 2]   [4, 3, 1]
```

The algorithm produces the safe sequence **P1 → P3 → P4 → P0 → P2**. Hit `▶ Play` to watch it happen.

Try switching to REQUEST mode — the default request is `P1 requests [1, 0, 2]`, which is granted because the state stays safe. Change it to `P0 requests [0, 2, 0]` to see a request that must wait (not enough Available), or edit the process vectors to construct an unsafe state yourself.
