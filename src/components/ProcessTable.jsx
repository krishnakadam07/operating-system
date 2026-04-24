import { computeNeed } from '../banker';

export default function ProcessTable({
  processes,
  numResources,
  onRemove,
  onUpdateVec,
}) {
  if (processes.length === 0) {
    return (
      <>
        <div className="section-label">
          <span className="section-num">04</span>
          <span>Process Table</span>
        </div>
        <div className="warning">No processes. Add one to get started.</div>
      </>
    );
  }

  // Grid template for the 3 vector rows (Max / Alloc / Need)
  // First column = label, rest = resource columns
  const gridStyle = {
    gridTemplateColumns: `70px repeat(${numResources}, 1fr)`,
  };

  return (
    <>
      <div className="section-label">
        <span className="section-num">04</span>
        <span>Process Table</span>
      </div>

      <div className="process-table-v">
        {processes.map((p) => {
          const need = computeNeed(p);
          return (
            <div key={p.id} className="pt-card">
              <div className="pt-card-head">
                <div className="pt-id">
                  <span className="pt-dot" style={{ background: p.color }} />
                  {p.id}
                </div>
                <button
                  onClick={() => onRemove(p.id)}
                  className="pt-remove"
                  aria-label={`Remove ${p.id}`}
                >
                  ×
                </button>
              </div>

              {/* Header row with resource labels */}
              <div className="pt-vec-row" style={gridStyle}>
                <span className="pt-vec-label"></span>
                {Array.from({ length: numResources }).map((_, i) => (
                  <span
                    key={i}
                    className="pt-vec-label"
                    style={{ textAlign: 'center' }}
                  >
                    R{i}
                  </span>
                ))}
              </div>

              {/* Max row */}
              <div className="pt-vec-row" style={gridStyle}>
                <span className="pt-vec-label">Max</span>
                {p.max.map((v, i) => (
                  <input
                    key={i}
                    type="number"
                    min="0"
                    className="pt-vec-input"
                    value={v}
                    onChange={(e) => onUpdateVec(p.id, 'max', i, e.target.value)}
                  />
                ))}
              </div>

              {/* Allocation row */}
              <div className="pt-vec-row" style={gridStyle}>
                <span className="pt-vec-label">Alloc</span>
                {p.alloc.map((v, i) => (
                  <input
                    key={i}
                    type="number"
                    min="0"
                    className="pt-vec-input"
                    value={v}
                    onChange={(e) => onUpdateVec(p.id, 'alloc', i, e.target.value)}
                  />
                ))}
              </div>

              {/* Need row (computed, read-only) */}
              <div className="pt-vec-row" style={gridStyle}>
                <span className="pt-vec-label">Need</span>
                {need.map((v, i) => (
                  <div key={i} className="pt-vec-need">{v}</div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
