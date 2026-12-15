"use client";

function Compass() {
  return (
    <div className="compass" aria-label="La bàn">
      <span className="compass-north">N</span>
      <span className="compass-east">E</span>
      <span className="compass-south">S</span>
      <span className="compass-west">W</span>
      <span className="compass-needle" />
      <span className="compass-center" />
    </div>
  );
}

export default function ViewportControls() {
  return (
    <>
      <div className="view-controls">
        <Compass />
        <div className="zoom-control">
          <button
            aria-label="Thu nhỏ"
            onClick={() => window.dispatchEvent(new Event("terra-zoom-out"))}
          >
            −
          </button>
          <span className="zoom-divider" />
          <button
            aria-label="Phóng to"
            onClick={() => window.dispatchEvent(new Event("terra-zoom-in"))}
          >
            +
          </button>
        </div>
      </div>
      <div className="coordinates">
        <span className="coordinate-dot" /> 0°00′ N&nbsp;&nbsp; 0°00′ E{" "}
        <span className="coordinate-divider" /> ĐỘ CAO 0 M
      </div>
    </>
  );
}
