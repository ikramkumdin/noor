import { MORE } from "../App";
import { Ic, PageHead, t } from "../ui";

export default function More() {
  return (
    <div className="fade">
      <PageHead eyebrow="NOOR" title={t("More")} />
      <div className="more-grid">
        {MORE.map((m) => (
          <a key={m.id} href={`#/${m.id}`} className="card more-item">
            <span className="more-ic"><Ic n={m.icon} size={24} /></span>
            <span><b>{t(m.label)}</b><small>{t(m.note)}</small></span>
          </a>
        ))}
      </div>
    </div>
  );
}
