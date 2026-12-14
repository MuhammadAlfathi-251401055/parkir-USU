import { Component } from "react";

// Penangkap galat halaman
class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div role="alert" className="card space-y-3">
        <p className="text-sm text-danger">
          Bagian ini gagal ditampilkan. Data tersimpan tidak diubah.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="btn btn-neutral"
        >
          Muat ulang
        </button>
      </div>
    );
  }
}

export default ErrorBoundary;
