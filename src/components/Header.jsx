export default function Header() {
  return (
    <header className="header">
      <div className="header-left">
        <div className="logo-mark">
          {/* Stacked coins-style mark to evoke the "banker" metaphor */}
          <svg viewBox="0 0 24 24" width="24" height="24">
            <ellipse cx="12" cy="6" rx="9" ry="2.5" fill="currentColor" />
            <path
              d="M3 6 v4 c0 1.4 4 2.5 9 2.5 s9-1.1 9-2.5 V6"
              fill="currentColor"
              opacity="0.7"
            />
            <path
              d="M3 11 v4 c0 1.4 4 2.5 9 2.5 s9-1.1 9-2.5 V11"
              fill="currentColor"
              opacity="0.45"
            />
            <path
              d="M3 16 v2 c0 1.4 4 2.5 9 2.5 s9-1.1 9-2.5 V16"
              fill="currentColor"
              opacity="0.25"
            />
          </svg>
        </div>
        <div>
          <h1 className="title">
            banker<span className="title-dot">.</span>algorithm
          </h1>
          <p className="subtitle">Deadlock Avoidance Visualizer</p>
        </div>
      </div>
      <div className="header-right">
        <span className="badge">
          <span className="badge-pulse" />
          live
        </span>
      </div>
    </header>
  );
}
