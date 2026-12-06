async function loadTopSellers() {
  const status = document.getElementById('status');
  const table = document.getElementById('games');
  const tbody = table.querySelector('tbody');

  try {
    const res = await fetch('/api/top-sellers');
    if (!res.ok) throw new Error('Network response not ok');
    const data = await res.json();
    status.style.display = 'none';
    table.style.display = '';
    tbody.innerHTML = '';
    data.items.forEach(item => {
      const tr = document.createElement('tr');
      const rank = document.createElement('td'); rank.textContent = item.rank;
      const title = document.createElement('td');
      const a = document.createElement('a'); a.href = item.url; a.textContent = item.title; a.target = '_blank';
      title.appendChild(a);
      const price = document.createElement('td'); price.textContent = item.price;
      tr.appendChild(rank); tr.appendChild(title); tr.appendChild(price);
      tbody.appendChild(tr);
    });
  } catch (err) {
    status.textContent = 'Failed to load: ' + err;
  }
}

loadTopSellers();
