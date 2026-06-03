const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const DB_PATH = path.join(__dirname, '../data/expenses.json');

let data = { expenses: [], nextId: 1 };
if (fs.existsSync(DB_PATH)) {
  try {
    data = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch (e) {
    // start fresh if corrupted
  }
}

// Automatically seed sample data if empty so the app has data on first open
if (data.expenses.length === 0) {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const dateStr = (day) => `${year}-${month}-${String(day).padStart(2, '0')}`;

  data.expenses = [
    {
      id: 1,
      title: "Grocery",
      amount: 326.80,
      category: "Shopping",
      date: dateStr(now.getDate()),
      note: "Market grocery shopping",
      type: "expense",
      mood: "Normal",
      time: "5:12 pm",
      created_at: new Date().toISOString()
    },
    {
      id: 2,
      title: "Transportation",
      amount: 15.00,
      category: "Transport",
      date: dateStr(now.getDate()),
      note: "Public bus fare",
      type: "expense",
      mood: "Normal",
      time: "5:12 pm",
      created_at: new Date().toISOString()
    },
    {
      id: 3,
      title: "Housing",
      amount: 185.75,
      category: "Bills",
      date: dateStr(now.getDate()),
      note: "Monthly electricity bill",
      type: "expense",
      mood: "Normal",
      time: "5:12 pm",
      created_at: new Date().toISOString()
    },
    {
      id: 4,
      title: "Food and Drink",
      amount: 156.00,
      category: "Food",
      date: dateStr(now.getDate() > 1 ? now.getDate() - 1 : 1),
      note: "Steak dinner with friends",
      type: "expense",
      mood: "Normal",
      time: "5:12 pm",
      created_at: new Date().toISOString()
    },
    {
      id: 5,
      title: "Entertainment",
      amount: 35.20,
      category: "Entertainment",
      date: dateStr(now.getDate() > 1 ? now.getDate() - 1 : 1),
      note: "Cinema movie ticket",
      type: "expense",
      mood: "Normal",
      time: "5:12 pm",
      created_at: new Date().toISOString()
    },
    {
      id: 6,
      title: "Vehicle Fuel",
      amount: 120.00,
      category: "Transport",
      date: dateStr(now.getDate() > 2 ? now.getDate() - 2 : 1),
      note: "Motorcycle fuel refill",
      type: "expense",
      mood: "Normal",
      time: "10:30 am",
      created_at: new Date().toISOString()
    }
  ];
  data.nextId = 7;
  save();
}
function save() {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

class Statement {
  constructor(sql) {
    this.sql = sql;
  }
  all(...params) {
    if (this.sql.includes('SELECT * FROM expenses WHERE 1=1')) {
      let rows = data.expenses;
      let pIdx = 0;
      if (this.sql.includes('category = ?')) {
        const cat = params[pIdx++];
        rows = rows.filter(r => r.category === cat);
      }
      if (this.sql.includes('date >= ?')) {
        const from = params[pIdx++];
        rows = rows.filter(r => r.date >= from);
      }
      if (this.sql.includes('date <= ?')) {
        const to = params[pIdx++];
        rows = rows.filter(r => r.date <= to);
      }
      if (this.sql.includes('LOWER(title) LIKE ?')) {
        const search = params[pIdx++].replace(/%/g, '');
        rows = rows.filter(r => r.title.toLowerCase().includes(search));
      }
      // order by date DESC, id DESC
      rows = rows.slice().sort((a, b) => {
        if (a.date !== b.date) return a.date > b.date ? -1 : 1;
        return b.id - a.id;
      });
      return rows;
    }
    if (this.sql.includes('SELECT category, SUM(amount) as total')) {
      const monthStr = params[0].replace('%', '');
      const rows = data.expenses.filter(r => r.date.startsWith(monthStr));
      const groups = {};
      rows.forEach(r => {
        groups[r.category] = (groups[r.category] || 0) + r.amount;
      });
      return Object.keys(groups).map(k => ({ category: k, total: groups[k] }));
    }
    return [];
  }
  get(...params) {
    if (this.sql.includes('SELECT SUM(amount) as total')) {
      const monthStr = params[0].replace('%', '');
      const rows = data.expenses.filter(r => r.date.startsWith(monthStr));
      const sum = rows.reduce((acc, r) => acc + r.amount, 0);
      return { total: sum };
    }
    if (this.sql.includes('SELECT * FROM expenses WHERE id = ?')) {
      return data.expenses.find(r => r.id === params[0]);
    }
    return null;
  }
  run(...params) {
    if (this.sql.includes('INSERT INTO expenses')) {
      const [title, amount, category, date, note, type, mood, time] = params;
      const id = data.nextId++;
      data.expenses.push({
        id,
        title,
        amount,
        category,
        date,
        note,
        type: type || 'expense',
        mood: mood || 'Normal',
        time: time || new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase(),
        created_at: new Date().toISOString()
      });
      save();
      return { lastInsertRowid: id };
    }
    if (this.sql.includes('UPDATE expenses')) {
      const [title, amount, category, date, note, type, mood, time, id] = params;
      const idx = data.expenses.findIndex(r => r.id === id);
      if (idx !== -1) {
        data.expenses[idx] = {
          ...data.expenses[idx],
          title,
          amount,
          category,
          date,
          note,
          type: type || 'expense',
          mood: mood || 'Normal',
          time: time || data.expenses[idx].time
        };
        save();
      }
      return { changes: 1 };
    }
    if (this.sql.includes('DELETE FROM expenses')) {
      if (this.sql.includes('WHERE id = ?')) {
        const id = params[0];
        data.expenses = data.expenses.filter(r => r.id !== id);
      } else {
        data.expenses = [];
      }
      save();
      return { changes: 1 };
    }
    return { changes: 0 };
  }
}

class Database {
  constructor() {}
  pragma() {}
  exec() {}
  prepare(sql) {
    return new Statement(sql);
  }
}

module.exports = new Database();
