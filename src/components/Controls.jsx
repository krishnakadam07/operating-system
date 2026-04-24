import { MODES } from '../banker';

export default function Controls({
  modeKey,
  onModeChange,
  onAddProcess,
  onReset,
  canAdd,
}) {
  return (
    <div className="controls">
      <div className="section-label">
        <span className="section-num">01</span>
        <span>Mode</span>
      </div>
      <div className="algo-grid">
        {Object.values(MODES).map((m) => (
          <button
            key={m.key}
            onClick={() => onModeChange(m.key)}
            className={`algo-btn ${modeKey === m.key ? 'algo-btn--active' : ''}`}
          >
            <span className="algo-name">{m.name}</span>
            <span className="algo-full">{m.fullName}</span>
          </button>
        ))}
      </div>

      <div className="section-label">
        <span className="section-num">02</span>
        <span>Processes</span>
      </div>
      <div className="action-row">
        <button
          onClick={onAddProcess}
          className="btn-primary"
          disabled={!canAdd}
        >
          + Add process
        </button>
        <button onClick={onReset} className="btn-ghost">
          Reset
        </button>
      </div>
    </div>
  );
}
