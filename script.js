const constants = {
  organic: { label: "Organic", a: 2.4, b: 1.05, c: 2.5, d: 0.38 },
  semi_detached: { label: "Semi-Detached", a: 3.0, b: 1.12, c: 2.5, d: 0.35 },
  embedded: { label: "Embedded", a: 3.6, b: 1.20, c: 2.5, d: 0.32 }
};

const form = document.getElementById("estimateForm");
const modelType = document.getElementById("modelType");
const eafBox = document.getElementById("eafBox");
const printBtn = document.getElementById("printBtn");
const themeToggle = document.getElementById("themeToggle");

function formatINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

function calculate(type, loc, costPM, model, eafValue) {
  const kloc = loc / 1000;
  const { a, b, c, d } = constants[type];
  const eaf = model === "intermediate" ? eafValue : 1;
  const effort = a * Math.pow(kloc, b) * eaf;
  const time = c * Math.pow(effort, d);
  const staff = effort / time;
  const cost = effort * costPM;
  return { kloc, effort, time, staff, cost };
}

function riskFromCost(cost) {
  if (cost < 1500000) return { text: "Low Risk", cls: "" };
  if (cost < 6000000) return { text: "Medium Risk", cls: "medium" };
  return { text: "High Risk", cls: "high" };
}

function updateUI(event) {
  if (event) event.preventDefault();

  const projectName = document.getElementById("projectName").value.trim() || "Untitled Project";
  const loc = Math.max(Number(document.getElementById("loc").value), 1);
  const costPM = Math.max(Number(document.getElementById("costPM").value), 1);
  const type = document.getElementById("projectType").value;
  const model = document.getElementById("modelType").value;
  const eafValue = Math.max(Number(document.getElementById("eaf").value), 0.1);

  const result = calculate(type, loc, costPM, model, eafValue);
  document.getElementById("resultProject").textContent = projectName;
  document.getElementById("klocOut").textContent = result.kloc.toFixed(2);
  document.getElementById("effortOut").textContent = result.effort.toFixed(2);
  document.getElementById("timeOut").textContent = result.time.toFixed(2);
  document.getElementById("staffOut").textContent = Math.ceil(result.staff);
  document.getElementById("costOut").textContent = formatINR(result.cost);
  document.getElementById("heroEffort").textContent = result.effort.toFixed(2);
  document.getElementById("heroTime").textContent = result.time.toFixed(2);

  const progress = Math.min(Math.max((result.cost / 8000000) * 100, 8), 100);
  document.getElementById("progressBar").style.width = `${progress}%`;

  const risk = riskFromCost(result.cost);
  const riskPill = document.getElementById("riskPill");
  riskPill.textContent = risk.text;
  riskPill.className = `status-pill ${risk.cls}`;

  updateComparison(loc, costPM, model, eafValue);
}

function updateComparison(loc, costPM, model, eafValue) {
  const body = document.getElementById("compareBody");
  body.innerHTML = "";

  Object.keys(constants).forEach(type => {
    const r = calculate(type, loc, costPM, model, eafValue);
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${constants[type].label}</td>
      <td>${r.effort.toFixed(2)} PM</td>
      <td>${r.time.toFixed(2)} M</td>
      <td>${Math.ceil(r.staff)}</td>
      <td>${formatINR(r.cost)}</td>
    `;
    body.appendChild(row);
  });
}

modelType.addEventListener("change", () => {
  eafBox.classList.toggle("show", modelType.value === "intermediate");
  updateUI();
});

form.addEventListener("submit", updateUI);
["projectName", "loc", "costPM", "projectType", "eaf"].forEach(id => {
  document.getElementById(id).addEventListener("input", updateUI);
});

printBtn.addEventListener("click", () => window.print());

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
  themeToggle.textContent = document.body.classList.contains("light") ? "☀" : "☾";
});

updateUI();
