export function SimulationHeader() {
  return (
    <header className="topbar">
      <a className="brand" href="#home" aria-label="Terra Studio trang chủ">
        <span className="brand-mark">
          <span />
          <span />
          <span />
        </span>
        <span className="brand-name">
          terra<span>studio</span>
        </span>
      </a>
      <div className="project-switcher">
        <span className="project-kicker">DỰ ÁN HIỆN TẠI</span>
        <span className="project-name">
          Thành phố mới <span className="chevron">⌄</span>
        </span>
      </div>
      <div className="topbar-actions">
        <span className="save-status">
          <span className="status-dot" /> Đã lưu
        </span>
        <button className="avatar" aria-label="Tài khoản Minh">
          M
        </button>
      </div>
    </header>
  );
}

export function ToolRail() {
  return (
    <aside className="tool-rail" aria-label="Công cụ">
      <button className="rail-button active" aria-label="Chọn" title="Chọn">
        <span className="cursor-icon">↖</span>
      </button>
      <button className="rail-button" aria-label="Địa hình" title="Địa hình">
        <span>⌁</span>
      </button>
      <button className="rail-button" aria-label="Đường sá" title="Đường sá">
        <span>⌇</span>
      </button>
      <button className="rail-button" aria-label="Công trình" title="Công trình">
        <span>▧</span>
      </button>
      <div className="rail-divider" />
      <button className="rail-button" aria-label="Lớp bản đồ" title="Lớp bản đồ">
        <span>◫</span>
      </button>
      <button className="rail-button" aria-label="Cài đặt" title="Cài đặt">
        <span>⚙</span>
      </button>
      <div className="rail-spacer" />
      <button className="rail-button help-button" aria-label="Trợ giúp" title="Trợ giúp">
        ?
      </button>
    </aside>
  );
}

export function SimulationFooter() {
  return (
    <footer className="bottom-bar">
      <span>
        <i className="bottom-status" /> MÔ PHỎNG SẴN SÀNG
      </span>
      <span className="bottom-center">
        Kéo để xoay <b>·</b> Cuộn để thu phóng <b>·</b> Nhấn chuột phải để di chuyển
      </span>
      <span className="bottom-right">
        TỈ LỆ <strong>1 : 25.000</strong>
        <span className="bottom-divider" /> v1.0.0
      </span>
    </footer>
  );
}
