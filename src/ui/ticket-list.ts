/** Builds the CSV export URL from the list's active filters. Empty filters are left out. */
export function buildExportUrl(filters: { status?: string; tag?: string }): string {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  const tag = filters.tag?.trim();
  if (tag) params.set("tag", tag);
  const query = params.toString();
  return query ? `/tickets/export.csv?${query}` : "/tickets/export.csv";
}

// The page script runs in the browser, so it is plain JavaScript in a string.
// buildExportUrl is embedded via toString() so the page and the tests share one implementation.
const SCRIPT = `
${buildExportUrl.toString()}

const statusEl = document.getElementById("status");
const tagEl = document.getElementById("tag");
const listEl = document.getElementById("tickets");
const exportBtn = document.getElementById("export");
const errorEl = document.getElementById("export-error");

function filters() {
  return { status: statusEl.value, tag: tagEl.value };
}

async function loadList() {
  const f = filters();
  const params = new URLSearchParams();
  if (f.status) params.set("status", f.status);
  if (f.tag.trim()) params.set("tag", f.tag.trim());
  listEl.textContent = "Loading tickets...";
  try {
    const res = await fetch("/tickets?pageSize=100&" + params);
    if (!res.ok) throw new Error("Could not load tickets");
    const page = await res.json();
    listEl.textContent = "";
    if (page.items.length === 0) listEl.textContent = "No tickets match.";
    for (const t of page.items) {
      const li = document.createElement("li");
      li.textContent = t.id + " [" + t.status + "] " + t.subject;
      listEl.appendChild(li);
    }
  } catch (e) {
    listEl.textContent = e.message;
  }
}

async function exportCsv() {
  errorEl.hidden = true;
  exportBtn.disabled = true;
  exportBtn.textContent = "Exporting...";
  try {
    const res = await fetch(buildExportUrl(filters()));
    if (!res.ok) {
      let message = "Export failed (" + res.status + ")";
      try { message = (await res.json()).error || message; } catch { /* keep the status message */ }
      throw new Error(message);
    }
    const blob = await res.blob();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "tickets.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(link.href);
  } catch (e) {
    errorEl.textContent = "Export failed: " + (e instanceof Error ? e.message : String(e));
    errorEl.hidden = false;
  } finally {
    exportBtn.disabled = false;
    exportBtn.textContent = "Export CSV";
  }
}

statusEl.addEventListener("change", loadList);
tagEl.addEventListener("change", loadList);
exportBtn.addEventListener("click", exportCsv);
loadList();
`;

/** The ticket list page: filters, the list, and the Export CSV button. */
export const TICKET_LIST_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Northwind Desk: tickets</title>
</head>
<body>
<h1>Tickets</h1>
<form onsubmit="return false">
  <label>Status
    <select id="status">
      <option value="">All</option>
      <option value="open">Open</option>
      <option value="pending">Pending</option>
      <option value="solved">Solved</option>
    </select>
  </label>
  <label>Tag <input id="tag" type="text"></label>
  <button id="export" type="button">Export CSV</button>
</form>
<p id="export-error" role="alert" hidden></p>
<ul id="tickets"></ul>
<script>${SCRIPT}</script>
</body>
</html>
`;
