// Klassennamen zusammensetzen: cx("seat", aktiv && "active") ergibt "seat active" bzw. "seat".
// false, null, undefined und "" fallen weg.
export const cx = (...names) => names.filter(Boolean).join(" ");
