const $ = (id) => document.getElementById(id);
let mode = "encrypt";
let lastOutput = "";
let lastKey = "";

const clean = (value) => value.toUpperCase().replace(/[^A-Z]/g, "");
const valueOf = (letter) => letter.charCodeAt(0) - 65;
const letterOf = (value) => String.fromCharCode(value + 65);

function makeRandomKey(length) {
  // Rejection sampling avoids modulo bias when mapping random bytes to 0–25.
  const result = [];
  while (result.length < length) {
    const bytes = new Uint8Array(Math.max(16, (length - result.length) * 2));
    crypto.getRandomValues(bytes);
    for (const byte of bytes) {
      if (byte < 234) result.push(letterOf(byte % 26));
      if (result.length === length) break;
    }
  }
  return result.join("");
}

function adjustedKey(rawKey, length) {
  const key = clean(rawKey);
  if (!length) return "";
  if (!key) return "";
  if (key.length >= length) return key.slice(0, length);
  return key.repeat(Math.ceil(length / key.length)).slice(0, length);
}

function updateCount() {
  const n = clean($("message").value).length;
  $("message-count").textContent = `${n} LETTER${n === 1 ? "" : "S"}`;
}

function setMode(next) {
  mode = next;
  document.querySelectorAll(".mode-btn").forEach(btn => btn.classList.toggle("active", btn.dataset.mode === mode));
  $("message-label").textContent = mode === "encrypt" ? "PLAINTEXT MESSAGE" : "CIPHERTEXT MESSAGE";
  $("output-label").textContent = mode === "encrypt" ? "CIPHERTEXT OUTPUT" : "DECRYPTED PLAINTEXT";
  $("run").innerHTML = `${mode === "encrypt" ? "ENCRYPT" : "DECRYPT"} MESSAGE <span>↗</span>`;
  $("key-note-text").textContent = "Short manual keys repeat; longer keys are trimmed to match the message.";
  $("output").textContent = "—";
  $("key-output").textContent = "—";
  $("trace").innerHTML = '<div class="empty-trace">Run an operation to see the modular arithmetic here.</div>';
  $("trace-count").textContent = "0 STEPS";
  $("result-status").textContent = "WAITING FOR INPUT";
  lastOutput = ""; lastKey = "";
}

function renderTrace(input, key, output) {
  const cards = [];
  for (let i = 0; i < input.length; i++) {
    const a = valueOf(input[i]), k = valueOf(key[i]), result = valueOf(output[i]);
    const calculation = mode === "encrypt"
      ? `${a} + ${k} = ${a + k}; mod 26 = ${result}`
      : `${a} − ${k} + 26 = ${a - k + 26}; mod 26 = ${result}`;
    cards.push(`<article class="trace-card" style="animation-delay:${Math.min(i * 35, 350)}ms"><small>POSITION ${String(i + 1).padStart(2, "0")}</small><strong>${input[i]} <span style="color:#718099">→</span> ${output[i]}</strong><p>${calculation}</p><p><b>Key:</b> ${key[i]} (${k})</p></article>`);
  }
  $("trace").innerHTML = cards.join("") || '<div class="empty-trace">No A–Z letters found. Enter at least one letter.</div>';
  $("trace-count").textContent = `${input.length} STEP${input.length === 1 ? "" : "S"}`;
}

function runCipher() {
  const input = clean($("message").value);
  const rawKey = clean($("key").value);
  updateCount();
  if (!input.length) return notify("Enter at least one letter from A to Z.");
  if (!rawKey.length) return notify("Enter a manual key or generate a random one.");

  const key = adjustedKey(rawKey, input.length);
  const output = [...input].map((letter, i) => {
    const a = valueOf(letter), k = valueOf(key[i]);
    return letterOf(mode === "encrypt" ? (a + k) % 26 : (a - k + 26) % 26);
  }).join("");

  lastOutput = output; lastKey = key;
  $("output").textContent = output;
  $("key-output").textContent = key;
  $("result-status").textContent = `${mode.toUpperCase()}ION COMPLETE · ${input.length} LETTERS`;
  renderTrace(input, key, output);
  $("key-note-text").textContent = rawKey.length < input.length
    ? `Manual key repeated to ${input.length} letters: ${key}`
    : rawKey.length > input.length
      ? `Manual key trimmed from ${rawKey.length} to ${input.length} letters.`
      : "Manual key length already matches the message.";
}

function notify(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => $("toast").classList.remove("show"), 2300);
}

async function copyText(value) {
  if (!value || value === "—") return notify("Nothing to copy yet.");
  try { await navigator.clipboard.writeText(value); notify("Copied to clipboard."); }
  catch { notify("Clipboard access is unavailable in this browser."); }
}

document.querySelectorAll(".mode-btn").forEach(btn => btn.addEventListener("click", () => setMode(btn.dataset.mode)));
$("message").addEventListener("input", updateCount);
$("run").addEventListener("click", runCipher);
$("random-key").addEventListener("click", () => {
  const length = clean($("message").value).length;
  if (!length) return notify("Enter a message first so the key gets the right length.");
  $("key").value = makeRandomKey(length);
  $("key-note-text").textContent = `Fresh random key generated with exactly ${length} letters.`;
  notify("Random key generated.");
});
$("clear-key").addEventListener("click", () => { $("key").value = ""; notify("Key cleared."); });
$("copy-output").addEventListener("click", () => copyText(lastOutput));
$("copy-key").addEventListener("click", () => copyText(lastKey));

$("alphabet").innerHTML = Array.from({length:26}, (_, i) => `<div class="letter-cell"><b>${letterOf(i)}</b><small>${i}</small></div>`).join("");
updateCount();