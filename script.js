// The menu: name, price in rupees, category, short description
const MENU = [
  ["Vada pav", 50, "Snacks", "Spiced potato fritter in a soft roll"],
  ["Samosa pav", 70, "Snacks", "Samosa in a soft roll"],
  ["Batata bhaji pav", 60, "Snacks", "Potato fritters in a soft roll"],
  ["Kanda bhaji pav", 60, "Snacks", "Onion fritters in a soft roll"],
  ["Misal pav", 140, "Snacks", "Spicy bean curry with a crunchy topping, 2 pav"],
  ["Vada usal with pav", 140, "Snacks", "Potato fritter in bean curry, 1 vada"],
  ["Batata vada", 90, "Snacks", "Spiced potato fritters, 2 pieces"],
  ["Samosa", 100, "Snacks", "2 pieces"],
  ["Batata bhaji", 90, "Snacks", "Potato fritters, 6 pieces"],
  ["Kanda bhaji", 90, "Snacks", "Onion fritters, 6 pieces"],
  ["Bread cutlet", 70, "Snacks", "2 pieces"],
  ["Kothimbir vadi", 100, "Snacks", "Coriander and gram flour bites, 4 pieces"],
  ["Sabudana vade", 130, "Snacks", "Crisp sago fritters, 2 pieces"],
  ["Sabudana khichadi", 120, "Snacks", "Sago pearls tossed with peanuts"],
  ["Bhajniche thalipeeth", 150, "Snacks", "Roasted multigrain flatbread, 1 piece"],
  ["Kande pohe", 80, "Snacks", "Flattened rice with onion"],
  ["Upma", 80, "Snacks", "Savoury semolina"],
  ["Bun maska", 80, "Snacks", "Buttered bun, 1 piece"],
  ["Zunka bhakar", 150, "Lunch", "Spiced gram flour with flatbread, 1 piece"],
  ["Puri bhaji", 150, "Lunch", "Fried puffed bread with potato"],
  ["Shrikhand puri", 170, "Lunch", "Sweet strained yoghurt with puri"],
  ["Dal tadka and steamed rice", 150, "Lunch", "Tempered lentils with rice"],
  ["Palak khichdi", 180, "Lunch", "Rice and lentils with spinach"],
  ["Masale bhaat and tomato saar", 300, "Lunch", "Spiced rice with tomato soup"],
  ["Tawa pulav and raita", 300, "Lunch", "Griddle-tossed rice with yoghurt"],
  ["Tea", 50, "Drinks", ""],
  ["Sol kadhi", 90, "Drinks", "Kokum and coconut milk"],
  ["Kokam sarbat", 60, "Drinks", "Sweet and sour kokum cooler"],
  ["Piyush", 120, "Drinks", "Sweet shrikhand drink"],
  ["Masala taak", 80, "Drinks", "Spiced buttermilk"],
  ["Plain taak", 60, "Drinks", "Buttermilk"],
  ["Sweet lassi", 80, "Drinks", ""],
  ["Extra pav", 30, "Extras", ""],
  ["Extra bhakri", 40, "Extras", ""],
  ["Extra curd", 60, "Extras", ""]
].map(([name, price, cat, note]) => ({ name, price, cat, note }));

const $ = (id) => document.getElementById(id);

// Marks one button in a group as selected
function selectTab(group, button) {
  group.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === button));
}

// ---------- Navigation button on phones ----------
const toggle = document.querySelector(".nav-toggle");
toggle.addEventListener("click", () => {
  const open = $("nav").classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});

// ---------- Is the shop open now? (uses the time in Mumbai) ----------
const hour = Number(new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Kolkata"
}).format(new Date()));

if ($("open-status")) {
  const isOpen = hour >= 7 && hour < 21;
  $("open-status").classList.toggle("closed", !isOpen);
  $("open-status").textContent = isOpen ? "Usually open now, until 9 pm" : "Closed now, opens at 7 am";
}

// ---------- Home page: ideas for the time of day ----------
if ($("time-tabs")) {
  const ideas = {
    morning: ["Kande pohe", "Upma", "Sabudana khichadi", "Bun maska", "Tea"],
    lunch: ["Zunka bhakar", "Puri bhaji", "Palak khichdi", "Shrikhand puri", "Masala taak"],
    evening: ["Vada pav", "Misal pav", "Kothimbir vadi", "Kanda bhaji", "Piyush"]
  };

  const showIdeas = (time) => {
    selectTab($("time-tabs"), document.querySelector(`[data-time="${time}"]`));
    $("board-list").innerHTML = ideas[time].map((name) => {
      const dish = MENU.find((d) => d.name === name);
      return `<li><span>${dish.name}</span><span>₹${dish.price}</span></li>`;
    }).join("");
  };

  $("time-tabs").addEventListener("click", (e) => {
    if (e.target.dataset.time) showIdeas(e.target.dataset.time);
  });
  showIdeas(hour < 11 ? "morning" : hour < 16 ? "lunch" : "evening");
}

// ---------- Menu page: search, filter and order planner ----------
if ($("menu-list")) {
  let category = "All";
  const order = {}; // dish name -> how many

  const showMenu = () => {
    const text = $("search").value.trim().toLowerCase();
    const found = MENU.filter((d) =>
      (category === "All" || d.cat === category) &&
      (d.name + " " + d.note).toLowerCase().includes(text));

    $("menu-list").innerHTML = ["Snacks", "Lunch", "Drinks", "Extras"].map((cat) => {
      const dishes = found.filter((d) => d.cat === cat);
      if (!dishes.length) return "";
      return `<h2>${cat}</h2><ul class="dishes">` + dishes.map((d) => `
        <li>
          <div><h3>${d.name}</h3><p>${d.note}</p></div>
          <span class="price">₹${d.price}</span>
          <button data-add="${d.name}" aria-label="Add ${d.name}">Add</button>
        </li>`).join("") + "</ul>";
    }).join("") || "<p>No dishes match. Try a shorter word, or choose All.</p>";
  };

  const showOrder = () => {
    const names = Object.keys(order);
    $("order-list").innerHTML = names.length
      ? names.map((n) => `<li><span>${n}</span><span class="qty">
          <button data-less="${n}" aria-label="One less ${n}">−</button>${order[n]}
          <button data-add="${n}" aria-label="One more ${n}">+</button></span></li>`).join("")
      : "<li>Nothing added yet</li>";
    const total = names.reduce((sum, n) => sum + order[n] * MENU.find((d) => d.name === n).price, 0);
    $("order-total").textContent = "₹" + total;
  };

  document.querySelector(".menu-layout").addEventListener("click", (e) => {
    const { add, less, cat } = e.target.dataset;
    if (add) order[add] = (order[add] || 0) + 1;
    if (less && --order[less] === 0) delete order[less];
    if (cat) { category = cat; selectTab($("category-tabs"), e.target); showMenu(); }
    if (e.target.id === "clear-order") Object.keys(order).forEach((n) => delete order[n]);
    showOrder();
  });
  $("search").addEventListener("input", showMenu);

  showMenu();
  showOrder();
}
