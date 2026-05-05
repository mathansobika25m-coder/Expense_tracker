 // ==========  GLOBAL VARIABLES  ==========
let entries = [];
let currentType = 'expense';
let currentTab = 'all';
let editId = null;
let nextId = 1;


// ==========  LOCAL STORAGE ==========
function saveToStorage() {
  localStorage.setItem('entries', JSON.stringify(entries));
}

function loadFromStorage() {
  const data = localStorage.getItem('entries');

  if (data) {
    entries = JSON.parse(data);

    if (entries.length > 0) {
      nextId = Math.max(...entries.map(e => e.id)) + 1;
    }
  }
}


// ==========  CHANGE ENTRY TYPE  ==========
function setType(type) {
  currentType = type;

  document.getElementById('btnExpense').classList.toggle('active', type === 'expense');
  document.getElementById('btnIncome').classList.toggle('active', type === 'income');

  updateCategoryOptions();
}


// ==========  UPDATE CATEGORY DROPDOWN  ==========
function updateCategoryOptions() {
  const select = document.getElementById('category');

  if (currentType === 'expense') {
    select.innerHTML = `
      <option value="">Select category</option>
      <option value="Food">Food</option>
      <option value="Transport">Transport</option>
      <option value="Entertainment">Entertainment</option>
      <option value="Other">Other</option>
    `;
  } else {
    select.innerHTML = `
      <option value="">Select category</option>
      <option value="Salary">Salary</option>
      <option value="Freelance">Freelance</option>
      <option value="Bonus">Bonus</option>
      <option value="Other">Other</option>
    `;
  }
}


// ==========  CHANGE TAB ==========
function setTab(tab) {
  currentTab = tab;

  document.getElementById('tabAll').classList.remove('active');
  document.getElementById('tabExpense').classList.remove('active');
  document.getElementById('tabIncome').classList.remove('active');

  document.getElementById(
    tab === 'all' ? 'tabAll' :
    tab === 'expense' ? 'tabExpense' : 'tabIncome'
  ).classList.add('active');

  renderEntries();
}


// ==========  ADD OR UPDATE ENTRY  ==========
function submitEntry() {
  const description = document.getElementById('description').value.trim();
  const amount = parseFloat(document.getElementById('amount').value);
  const category = document.getElementById('category').value;
  const date = document.getElementById('date').value;

  // Validation
  if (!description) return alert('Please enter a description');
  if (!amount || amount <= 0) return alert('Enter valid amount');
  if (!category) return alert('Select a category');
  if (!date) return alert('Select a date');

  if (editId !== null) {
    // UPDATE
    const entry = entries.find(e => e.id === editId);
    if (entry) {
      entry.type = currentType;
      entry.description = description;
      entry.amount = amount;
      entry.category = category;
      entry.date = date;
    }

    editId = null;
    document.getElementById('submitBtn').textContent = '+ Add Entry';
    document.getElementById('submitBtn').classList.remove('editing');

  } else {
    // ADD
    entries.push({
      id: nextId++,
      type: currentType,
      description,
      amount,
      category,
      date
    });
  }

  saveToStorage();

  // Reset form
  resetForm();

  renderEntries();
  updateStats();
}


// ========== RESET FORM ==========
function resetForm() {
  document.getElementById('description').value = '';
  document.getElementById('amount').value = '';
  document.getElementById('category').value = '';

  setTodayDate();
}


// ==========  EDIT ENTRY  ==========
function editEntry(id) {
  const entry = entries.find(e => e.id === id);
  if (!entry) return;

  editId = id;
  setType(entry.type);

  document.getElementById('description').value = entry.description;
  document.getElementById('amount').value = entry.amount;
  document.getElementById('date').value = entry.date;
  document.getElementById('category').value = entry.category;

  document.getElementById('submitBtn').textContent = 'Update Entry';
  document.getElementById('submitBtn').classList.add('editing');
}


// ==========  DELETE ENTRY  ==========
function deleteEntry(id) {
  if (!confirm('Delete this entry?')) return;

  entries = entries.filter(e => e.id !== id);

  saveToStorage();
  renderEntries();
  updateStats();
}


// ==========  RENDER ENTRIES  ==========
function renderEntries() {
  const list = document.getElementById('entriesList');

  let filtered = entries.filter(e =>
    currentTab === 'all' || e.type === currentTab
  );

  // Sort by latest date
  filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

  if (filtered.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <p>No entries yet</p>
      </div>
    `;
    return;
  }

  let html = '';

  filtered.forEach(entry => {
    const sign = entry.type === 'expense' ? '-' : '+';
    const icon = entry.type === 'income' ? '↑' : '';

    html += `
      <div class="entry ${entry.type}">
        <div class="entry-icon">${icon}</div>

        <div class="entry-info">
          <div class="entry-name">${entry.description}</div>
          <div class="entry-meta">${entry.category} • ${entry.date}</div>
        </div>

        <div class="entry-amount">
          ${sign} Rs ${entry.amount.toFixed(2)}
        </div>

        <div class="entry-actions">
          <button onclick="editEntry(${entry.id})">Edit</button>
          <button onclick="deleteEntry(${entry.id})">Delete</button>
        </div>
      </div>
    `;
  });

  list.innerHTML = html;
}


// ==========  UPDATE STATS  ==========
function updateStats() {
  let income = 0;
  let expense = 0;

  entries.forEach(e => {
    if (e.type === 'income') income += e.amount;
    else expense += e.amount;
  });

  const balance = income - expense;

  document.getElementById('totalIncome').textContent = `Rs ${income.toFixed(2)}`;
  document.getElementById('totalExpenses').textContent = `Rs ${expense.toFixed(2)}`;
  document.getElementById('netBalance').textContent = `Rs ${balance.toFixed(2)}`;
}


// ==========  DATE HELPER ==========
function setTodayDate() {
  const today = new Date();
  const yyyy = today.getFullYear();
  let mm = String(today.getMonth() + 1).padStart(2, '0');
  let dd = String(today.getDate()).padStart(2, '0');

  document.getElementById('date').value = `${yyyy}-${mm}-${dd}`;
}


// ==========  INIT ==========
loadFromStorage();
updateCategoryOptions();
setTodayDate();
renderEntries();
updateStats();
