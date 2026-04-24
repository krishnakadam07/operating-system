// Banker's Algorithm — Deadlock Avoidance
//
// Each process: { id, max: number[], alloc: number[] }
// available: number[]  (free instances of each resource type)
// numResources is derived from max.length / available.length
//
// The algorithms return rich trace objects so the UI can step through
// iteration-by-iteration (just like the scheduler's timeline).

// ---------- vector helpers ----------
const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const le = (a, b) => a.every((v, i) => v <= b[i]); // a <= b, element-wise
const copy = (a) => [...a];

export function computeNeed(p) {
  return p.max.map((v, i) => Math.max(0, v - p.alloc[i]));
}

// ---------- input validation ----------
export function validateState(processes, available) {
  if (processes.length === 0) return { valid: false, reason: 'no processes' };

  const m = available.length;
  for (const p of processes) {
    if (p.max.length !== m || p.alloc.length !== m) {
      return { valid: false, reason: `${p.id}: vector length mismatch` };
    }
    if (p.max.some((v) => v < 0) || p.alloc.some((v) => v < 0)) {
      return { valid: false, reason: `${p.id}: negative values` };
    }
    for (let i = 0; i < m; i++) {
      if (p.alloc[i] > p.max[i]) {
        return {
          valid: false,
          reason: `${p.id}: allocation [${p.alloc}] exceeds max [${p.max}] at R${i}`,
        };
      }
    }
  }
  if (available.some((v) => v < 0)) {
    return { valid: false, reason: 'available has negative values' };
  }
  return { valid: true };
}

// ---------- Safety Algorithm ----------
// Returns:
//   safe:     boolean
//   sequence: string[]  — safe sequence of process ids (if safe)
//   steps:    array of per-iteration records for the visualizer
//   deadlocked: string[] — process ids that can never finish (if unsafe)
export function safetyAlgorithm(processes, available) {
  let work = copy(available);
  const finish = {};
  processes.forEach((p) => {
    finish[p.id] = false;
  });

  const steps = [];
  const sequence = [];

  let iter = 0;

  // Each "step" finishes one process, or terminates the loop.
  // Safety picks the first unfinished process whose Need <= Work.
  // (Textbook order — we scan processes in their listed order.)
  // Loop runs at most N+1 times; the final iteration ends it.
  for (;;) {
    iter++;
    const workBefore = copy(work);
    const finishBefore = { ...finish };

    const considered = [];
    let picked = null;

    for (const p of processes) {
      if (finish[p.id]) continue;
      const need = computeNeed(p);
      const fits = le(need, work);
      considered.push({ pid: p.id, need, fits });
      if (fits && !picked) picked = p;
    }

    if (!picked) {
      // No unfinished process fits — the loop halts here.
      const unfinished = processes.filter((p) => !finish[p.id]).map((p) => p.id);
      steps.push({
        iter,
        workBefore,
        finishBefore,
        considered,
        picked: null,
        workAfter: copy(work),
        done: true,
      });

      if (unfinished.length === 0) {
        return { safe: true, sequence, steps };
      }
      return { safe: false, sequence, steps, deadlocked: unfinished };
    }

    const need = computeNeed(picked);
    const workAfter = add(work, picked.alloc);
    work = workAfter;
    finish[picked.id] = true;
    sequence.push(picked.id);

    steps.push({
      iter,
      workBefore,
      finishBefore,
      considered,
      picked: picked.id,
      pickedNeed: need,
      pickedAlloc: copy(picked.alloc),
      workAfter: copy(workAfter),
      done: false,
    });
  }
}

// ---------- Resource-Request Algorithm ----------
// Given a pending request from `pid`, check whether it can be safely granted.
// Steps:
//   1. request <= need?     -> else: error (exceeded declared max)
//   2. request <= available? -> else: wait
//   3. pretend-grant (update alloc, available, need)
//   4. run safety on the new state
//      safe  -> accept & grant
//      unsafe -> roll back, deny
export function requestAlgorithm(processes, available, pid, req) {
  const target = processes.find((p) => p.id === pid);
  const trace = [];

  if (!target) {
    return {
      accepted: false,
      reason: `process ${pid} not found`,
      trace,
    };
  }

  if (req.length !== available.length) {
    return {
      accepted: false,
      reason: 'request vector length mismatch',
      trace,
    };
  }

  if (req.some((v) => v < 0)) {
    return {
      accepted: false,
      reason: 'request has negative values',
      trace,
    };
  }

  const need = computeNeed(target);

  // Step 1: request <= need
  const step1Ok = le(req, need);
  trace.push({
    step: 1,
    title: 'Request ≤ Need',
    pid,
    request: copy(req),
    need: copy(need),
    ok: step1Ok,
    note: step1Ok
      ? 'Request is within declared maximum. OK.'
      : 'Request exceeds declared maximum — error (process lied about its max).',
  });
  if (!step1Ok) {
    return {
      accepted: false,
      reason: 'request exceeds declared maximum need',
      trace,
    };
  }

  // Step 2: request <= available
  const step2Ok = le(req, available);
  trace.push({
    step: 2,
    title: 'Request ≤ Available',
    pid,
    request: copy(req),
    available: copy(available),
    ok: step2Ok,
    note: step2Ok
      ? 'Enough free resources to tentatively grant.'
      : 'Not enough free resources — process must wait.',
  });
  if (!step2Ok) {
    return {
      accepted: false,
      reason: 'insufficient resources — process must wait',
      trace,
    };
  }

  // Step 3: tentative grant
  const newAvailable = sub(available, req);
  const newProcesses = processes.map((p) =>
    p.id === pid ? { ...p, alloc: add(p.alloc, req) } : p
  );
  const newTargetAlloc = newProcesses.find((p) => p.id === pid).alloc;
  const newTargetNeed = sub(need, req);

  trace.push({
    step: 3,
    title: 'Tentative grant',
    pid,
    before: {
      available: copy(available),
      alloc: copy(target.alloc),
      need: copy(need),
    },
    after: {
      available: copy(newAvailable),
      alloc: copy(newTargetAlloc),
      need: copy(newTargetNeed),
    },
    note: 'Pretend to grant: subtract request from Available, add to Allocation, subtract from Need.',
  });

  // Step 4: safety check on the new state
  const safety = safetyAlgorithm(newProcesses, newAvailable);
  trace.push({
    step: 4,
    title: 'Safety check on new state',
    pid,
    safe: safety.safe,
    sequence: safety.sequence,
    deadlocked: safety.deadlocked || [],
    note: safety.safe
      ? `New state is SAFE. Safe sequence: ${safety.sequence.join(' → ')}. Grant the request.`
      : `New state is UNSAFE. Rolling back — deny the request.`,
  });

  return {
    accepted: safety.safe,
    reason: safety.safe ? 'request granted' : 'granting leads to an unsafe state',
    trace,
    safetyResult: safety,
    newState: { processes: newProcesses, available: newAvailable },
  };
}

// ---------- mode registry (mirrors ALGORITHMS in the scheduler) ----------
export const MODES = {
  safety: {
    key: 'safety',
    name: 'SAFETY',
    fullName: 'Safety Algorithm',
    description:
      'Find a safe sequence — an order in which every process can finish given current resources.',
  },
  request: {
    key: 'request',
    name: 'REQUEST',
    fullName: 'Resource-Request Algorithm',
    description:
      'Simulate a process requesting resources. Grant only if the new state is still safe.',
  },
};
