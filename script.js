const balanceEl = document.getElementById('balance');
const form = document.getElementById('transaction-form');
const incomeList = document.getElementById('income-list');
const expenseList = document.getElementById('expense-list');
const ctx = document.getElementById('expenseChart');

let transactions = JSON.parse(localStorage.getItem('collegeTransactions')) || [];
let chart;

function getCurrentDateTime() {
  const now = new Date();
  return now.toLocaleString();
}

function updateBalance() {
  const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  balanceEl.textContent = (income - expense).toFixed(2);
}

function renderTransactions() {
  incomeList.innerHTML = '';
  expenseList.innerHTML = '';
  transactions.forEach((t, i) => {
    const li = document.createElement('li');
    li.classList.add(t.type);
    li.innerHTML = `
      <div>
        <strong>${t.desc}</strong> - ₹${t.amount} (${t.category})
        <br><small>${t.dateTime}</small>
      </div>
      <button onclick="deleteTransaction(${i})">✖</button>
    `;
    t.type === 'income' ? incomeList.appendChild(li) : expenseList.appendChild(li);
  });
}

function renderChart() {
  const expenses = transactions.filter(t => t.type === 'expense');
  const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);
  const expenseData = expenses.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});

  const labels = Object.keys(expenseData);
  const data = Object.values(expenseData);
  const labelsWithPercent = labels.map((cat, i) => {
    const percent = ((data[i] / totalExpense) * 100).toFixed(1);
    return `${cat} (${percent}%)`;
  });

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: labelsWithPercent,
      datasets: [{ data, backgroundColor: ['#60a5fa', '#34d399', '#facc15', '#f87171', '#a78bfa'] }]
    },
    options: {
      plugins: {
        legend: { position: 'bottom' },
        tooltip: {
          callbacks: { label: (context) => `${context.label}: ₹${context.parsed}` }
        }
      }
    }
  });
}

form?.addEventListener('submit', e => {
  e.preventDefault();
  const desc = document.getElementById('desc').value.trim();
  const amount = parseFloat(document.getElementById('amount').value);
  const category = document.getElementById('category').value;
  const type = document.getElementById('type').value;
  if (!desc || isNaN(amount)) return alert('Please enter valid details');
  const transaction = { desc, amount, category, type, dateTime: getCurrentDateTime() };
  transactions.push(transaction);
  localStorage.setItem('collegeTransactions', JSON.stringify(transactions));
  form.reset();
  renderTransactions();
  updateBalance();
  renderChart();
});

function deleteTransaction(index) {
  transactions.splice(index, 1);
  localStorage.setItem('collegeTransactions', JSON.stringify(transactions));
  renderTransactions();
  updateBalance();
  renderChart();
}

function checkLogin() {
  const user = localStorage.getItem('currentUser');
  if (!user) {
    window.location.href = 'signup.html';
  }
}

function logout() {
  localStorage.removeItem('currentUser');
  window.location.href = 'signup.html';
}

if (ctx) {
  renderTransactions();
  updateBalance();
  renderChart();
}
