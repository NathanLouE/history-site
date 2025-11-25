// Only run if the page has a #timeline element
const container = document.getElementById('timeline');
if (container) {
  // Safe date formatter (prevents RangeError on invalid dates)
  const toMonthDay = iso => {
    if (!iso || typeof iso !== 'string') return '';

  // If it’s a freeform label like "Early February 1939", just show it as-is
  if (!/^\d{4}(-\d{2})?(-\d{2})?$/.test(iso)) return iso;

  const parts = iso.split('-').map(Number);
  const [year, month, day] = parts;

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  if (year && month && day) {
    // Full date
    return `${monthNames[month - 1]} ${day}`;
  } else if (year && month) {
    // Month only
    return `Early ${monthNames[month - 1]}`;
  }

  return iso; // fallback
  };

  function renderTimeline(data) {
    const frag = document.createDocumentFragment();

    // --- Sort years by numeric year found at the end of each label ---
    const years = Object.keys(data).sort((a, b) => {
      const yearA = parseInt(a.match(/\d{4}$/)); // extract trailing 4 digits
      const yearB = parseInt(b.match(/\d{4}$/));
      if (!isNaN(yearA) && !isNaN(yearB)) return yearA - yearB;
      return 0; // leave non-year labels in their original order
    });

    for (const year of years) {
      // Year / section heading
      const h1 = document.createElement('h1');
      h1.textContent = year;
      frag.appendChild(h1);

      // Sort each year's events chronologically
      const events = data[year].slice().sort((a, b) => a.date.localeCompare(b.date));

      for (const e of events) {
        const p = document.createElement('p');
        const dateSpan = document.createElement('span');
        dateSpan.className = 'date';

        // Optional link around the date
        if (e.url) {
          const a = document.createElement('a');
          a.href = e.url;
          a.textContent = `${toMonthDay(e.date)}:`;
          if (/^https?:\/\//.test(e.url)) {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
          }
          dateSpan.appendChild(a);
        } else {
          dateSpan.textContent = `${toMonthDay(e.date)}:`;
        }

        p.appendChild(dateSpan);

        // --- Handle arrays or multi-line text with \n ---
        let description = "";
        if (Array.isArray(e.text)) {
          description = e.text.join("<br>");
        } else if (typeof e.text === "string") {
          description = e.text.replace(/\n/g, "<br>");
        }

        // Add the description after the date
        p.innerHTML += " " + description;
        frag.appendChild(p);
      }
    }

    container.appendChild(frag);
  }

  // --- Fetch timeline data (same folder) ---
  fetch('events.json')
    .then(r => {
      if (!r.ok) throw new Error(`Failed to load events.json (${r.status})`);
      return r.json();
    })
    .then(renderTimeline)
    .catch(err => {
      container.textContent = 'Sorry—could not load timeline.';
      console.error(err);
    });
}
