const form = document.getElementById("poem-form");
const poemList = document.getElementById("poem-list");
const searchInput = document.getElementById("search-input");
const importBtn = document.getElementById("import-btn");
const importText = document.getElementById("import-text");
const fileInput = document.getElementById("file-input");
const submitBtn = form.querySelector("button[type='submit']");

// Load existing poems from browser storage (or start with an empty list)
let poems = JSON.parse(localStorage.getItem("myPoems")) || [];
let editingId = null;

function savePoems() {
localStorage.setItem("myPoems", JSON.stringify(poems));
}

function renderPoems(filterText = "") {
  poemList.innerHTML = "";
  const query = filterText.toLowerCase();
  const filtered = poems.filter((p) => {
    return (
      p.title.toLowerCase().includes(query) ||
      p.body.toLowerCase().includes(query) ||
      (p.tag || "").toLowerCase().includes(query)
    );
  });

if (filtered.length === 0) {
  poemList.innerHTML = `<p style="text-align:center; color:#666;">No poems found yet. Add or import one above!</p>`;
  return;
}

filtered.forEach((poem) => {
  const card = document.createElement("div");
  card.className = "poem-card";

  // Only show "Edited:" if this poem has an editedDate
  const editiedHTML = poem.editedDate
  ? ` | <span><strong>Edited:</strong> ${poem.editedDate}</span>`
  :"";

  card.innerHTML = `
    <h3>${escapeHTML(poem.title)}</h3>
    <div class="poem-meta">
      <span><strong>Status:</strong> ${escapeHTML(poem.status)}</span> |
      <span><strong>Theme:</strong> ${escapeHTML(poem.tag || "Untagged")}</span> |
      <span><strong>Added:</strong> ${poem.date}</span>${editiedHTML}
    </div>
    <div class="poem-body">${escapeHTML(poem.body)}</div>
    <button class="edit-btn" onclick="editPoem(${poem.id})">Edit</button>
    <button class="delete-btn" onclick="deletePoem(${poem.id})">Delete</button>
    `;
    poemList.appendChild(card);
  });
}

// Prevent broken formatting if a poem contains < or > symbols
function escapeHTML(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Edit a poem
window.editPoem = function (id) {
  const poem = poems.find((p) => p.id === id);
  if (!poem) return;

  // Fill the form with the poem's existing values
  document.getElementById("poem-title").value = poem.title;
  document.getElementById("poem-tag").value = poem.tag || "";
  document.getElementById("poem-status").value = poem.status;
  document.getElementById("poem-body").value = poem.body;

  // Switch form into edit mode
  editingId = id;
  submitBtn.textContent = "Update Poem";
  form.scrollIntoView({behavior: "smooth", block: "start"});
  document.getElementById("poem-body").focus({preventScroll: true});
};

// Save a new poem OR update an existing one
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const title = document.getElementById("poem-title").value.trim();
  const tag = document.getElementById("poem-tag").value.trim();
  const status = document.getElementById("poem-status").value;
  const body = document.getElementById("poem-body").value.trim();

  if (editingId !== null) {
    // Update the existing poem
    const index = poems.findIndex((p) => p.id === editingId);
    if (index !== -1) {
      poems[index] = {
        ...poems[index], // keeps the original id and date
        title,
        tag,
        status,
        body,
        editedDate: new Date().toLocaleDateString(),
      };
    }
    editingId = null;
    submitBtn.textContent = "Save Poem";
  } 
  
  savePoems();
  renderPoems(searchInput.value);
  form.reset();
});

// Delete a poem
window.deletePoem = function (id) {
  poems = poems.filter((p) => p.id !== id);
  savePoems();
  renderPoems(searchInput.value);
};

// Live search
searchInput.addEventListener("input", (e) => {
  renderPoems(e.target.value);
});

// Read uploaded .txt file into the import box
fileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event) => {
    importText.value = event.target.result;
  };
  reader.readAsText(file);
});

// Parse and import multiple poems separated by ---
importBtn.addEventListener("click", () => {
  const raw = importText.value.trim();
  if (!raw) return;
  const chunks = raw.split(/\s*---\s*/).map((c) => c.trim()).filter(Boolean);

  chunks.forEach((chunk, index) => {
    const lines = chunk.split(/\r?\n/);
    const firstLine = lines[0];
    const body = lines.slice(1).join("\n").trim();

    const newPoem = {
      id: Date.now() + index,
      title: firstLine.length > 0 ? firstLine : `Imported Poem #${index + 1}`,
      tag: "Imported",
      status: "Draft",
      body: body || chunk,
      date: new Date().toLocaleDateString(),
    };

  poems.unshift(newPoem);
});

  savePoems();
  renderPoems(searchInput.value);
  importText.value = "";
  fileInput.value = "";
  alert(`Imported ${chunks.length} poem(s)!`);
});

// Initial load
renderPoems();