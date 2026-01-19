function convertTimeToSeconds(time) {
  if (!time) return NaN;
  var parts = time.split(":").map(Number);
  if (parts.length < 2 || parts.length > 3 || parts.some(Number.isNaN)) return NaN;
  var hours = parts.length === 3 ? parts[0] : 0;
  var minutes = parts.length === 3 ? parts[1] : parts[0];
  var seconds = parts.length === 3 ? parts[2] : parts[1];
  return hours * 3600 + minutes * 60 + seconds;
}

function convertSecondsToTime(seconds) {
  var safeSeconds = Math.max(0, Number(seconds) || 0);
  var hours = Math.floor(safeSeconds / 3600);
  var minutes = Math.floor((safeSeconds % 3600) / 60);
  var secs = safeSeconds % 60;
  return (
    (hours + "").padStart(2, "0") +
    ":" +
    (minutes + "").padStart(2, "0") +
    ":" +
    (secs + "").padStart(2, "0")
  );
}

function formatDurationInput(rawValue) {
  var digits = (rawValue || "").replace(/\D/g, "").slice(0, 6);
  if (digits.length === 0) return "00:00:00";
  var padded = digits.padStart(6, "0");
  var hours = padded.slice(0, 2);
  var minutes = padded.slice(2, 4);
  var seconds = padded.slice(4, 6);
  return hours + ":" + minutes + ":" + seconds;
}

function formatDurationPartial(rawValue, cursorPos) {
  var raw = rawValue || "";
  var digits = raw.replace(/\D/g, "").slice(0, 6);
  var digitsBeforeCursor = raw.slice(0, cursorPos).replace(/\D/g, "").length;
  var formatted = "";

  if (digits.length <= 2) {
    formatted = digits;
  } else if (digits.length <= 4) {
    formatted = digits.slice(0, 2) + ":" + digits.slice(2);
  } else {
    formatted = digits.slice(0, 2) + ":" + digits.slice(2, 4) + ":" + digits.slice(4);
  }

  var cursor = digitsBeforeCursor;
  if (digitsBeforeCursor > 2 && digitsBeforeCursor <= 4) cursor += 1;
  if (digitsBeforeCursor > 4) cursor += 2;
  cursor = Math.min(cursor, formatted.length);

  return { value: formatted, cursor: cursor };
}
