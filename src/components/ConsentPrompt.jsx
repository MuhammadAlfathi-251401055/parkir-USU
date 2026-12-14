import { Link } from "react-router-dom";
import {
  CONSENT_ITEMS,
  saveConsent,
  useConsentStatus,
} from "../hooks/useConsent";

// Persetujuan opsional
function ConsentPrompt({ id }) {
  const status = useConsentStatus(id);
  const item = CONSENT_ITEMS[id];
  if (status !== "unset") return null;

  return (
    <section className="card space-y-3" aria-labelledby={`consent-${id}`}>
      <h2 id={`consent-${id}`} className="font-bold text-ink">
        {item.title}
      </h2>
      <p className="text-sm text-muted">
        {item.purpose} {item.stored}
      </p>
      <p className="text-sm text-muted">{item.shared}</p>
      <p className="text-sm text-muted">Jika menolak: {item.denied}</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={() => saveConsent({ [id]: "granted" })}
          className="btn btn-outline"
        >
          Setuju
        </button>
        <button
          type="button"
          onClick={() => saveConsent({ [id]: "denied" })}
          className="btn btn-outline"
        >
          Tolak
        </button>
        <Link to="/privacy" className="btn btn-neutral">
          Baca kebijakan privasi
        </Link>
      </div>
    </section>
  );
}

export default ConsentPrompt;
