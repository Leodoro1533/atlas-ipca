const year = document.querySelector("#year");
const chart = document.querySelector("#chart");
const number = new Intl.NumberFormat("pt-BR", {minimumFractionDigits: 2, maximumFractionDigits: 2});
const months = "jan fev mar abr mai jun jul ago set out nov dez".split(" ");
const years = [...new Set(serie.map(([date]) => date.slice(0, 4)))].reverse();
years.forEach(value => year.add(new Option(value, value)));
const selected = () => serie.filter(([date]) => date.startsWith(year.value));
const rates = serie.map(([, rate]) => rate);
const min = Math.min(0, ...rates);
const range = Math.max(...rates) - min;
function render() {
  const rows = selected();
  const peak = Math.max(...rows.map(([, rate]) => rate));
  document.querySelector("#peak").textContent = number.format(peak) + "%";
  view(year.value);
  const factor = rows.reduce((value, [, rate]) => value * (1 + rate / 100), 1);
  document.querySelector("#total").textContent = number.format((factor - 1) * 100) + "%";
  document.querySelector("#adjusted").textContent = "R$ " + number.format(100 * factor);
  chart.style.setProperty("--zero", (-min / range * 100) + "%");
  chart.replaceChildren();
  for (const [date, rate] of rows) {
    const row = document.createElement("div");
    row.className = "month";
    row.innerHTML = '<span></span><div class="rail"><div class="bar"></div></div><span class="rate"></span>';
    row.firstChild.textContent = months[Number(date.slice(5)) - 1];
    row.lastChild.textContent = number.format(rate) + "%";
    const bar = row.querySelector(".bar");
    bar.style.left = ((Math.min(0, rate) - min) / range * 100) + "%";
    bar.style.width = (Math.abs(rate) / range * 100) + "%";
    bar.classList.toggle("negative", rate < 0);
    chart.append(row);
  }
}
year.onchange = render;
document.querySelector("#download").onclick = () => {
  const csv = ["mes;ipca_percentual", ...selected().map(([m, r]) => m + ";" + number.format(r))];
  const url = URL.createObjectURL(new Blob(["\ufeff" + csv.join("\r\n")], {type:"text/csv;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "ipca-" + year.value + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
render();
