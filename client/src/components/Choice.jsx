import { cx } from "../cx";

// Umschalter: eine Reihe Knöpfe, von denen genau einer gewählt ist. options = [[wert, beschriftung], …]
export default function Choice({ value, options, onChange }) {
  return (
    <div className="opts">
      {options.map(([v, label]) => (
        <button key={String(v)} type="button" className={cx("wide", value === v && "on")} onClick={() => onChange(v)}>{label}</button>
      ))}
    </div>
  );
}
