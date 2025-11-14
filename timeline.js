// Only run if the page has a #timeline element
const container = document.getElementById('timeline');
if (container) {
  // Format ISO date to "[Month] [Day]"
  const monthDayFmt = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric' });
  const toMonthDay = iso => {
    const d = new Date(iso);
    return isNaN(d) ? iso : monthDayFmt.format(d);
  };

  function renderTimeline(data) {
    const frag = document.createDocumentFragment();
    const years = Object.keys(data).sort((a, b) => {
      // Extract the last 4 digits (year number) from each label
      const yearA = parseInt(a.match(/\d{4}$/));
      const yearB = parseInt(b.match(/\d{4}$/));
      // If both have numbers, sort by number; otherwise keep as written
      if (!isNaN(yearA) && !isNaN(yearB)) return yearA - yearB;
      return 0;
    });
    for (const year of years) {
      const h1 = document.createElement('h1');
      h1.textContent = year;
      frag.appendChild(h1);

      // Sort each year's events by date
      const events = data[year].slice().sort((a, b) => a.date.localeCompare(b.date));
      for (const e of events) {
        const p = document.createElement('p');
        const dateSpan = document.createElement('span');
        dateSpan.className = 'date';

        // Clickable link for later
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

        // Handle different text formats: array, multiline, or simple string
        let description = "";
        if (Array.isArray(e.text)) {
          // Join arrays with <br> for clean multi-line display
          description = e.text.join("<br>");
        } else if (typeof e.text === "string") {
          // Replace \n with <br> for readable newlines
          description = e.text.replace(/\n/g, "<br>");
        }

        // Add the description with spacing
        p.innerHTML += " " + description;
        frag.appendChild(p);
      }
    }

    container.appendChild(frag);
  }

  // Load JSON file (same folder)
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
