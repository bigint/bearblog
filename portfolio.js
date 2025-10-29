document.addEventListener("DOMContentLoaded", () => {
  const main = document.querySelector("main") || document.body;

  const vault = document.createElement("div");
  vault.style.padding = "16px";
  vault.style.background = "#111827";
  vault.style.borderRadius = "15px";
  vault.style.lineHeight = "1.6";
  vault.style.color = "#ddd";
  main.insertBefore(vault, main.firstChild);

  const formatINR = v =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(v);

  const formatUSD = v =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(v);

  const formatDate = iso =>
    new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric"
    });

  const GAP = '<div style="height:12px"></div>';

  async function loadVault() {
    try {
      const res = await fetch("https://api.yoginth.com/portfolio", {
        method: "GET",
        headers: { Accept: "application/json" }
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      const { updatedAt, rates, balances } = data || {};
      if (!rates || !balances) return;

      const { ethToInr = 0, usdToInr = 0 } = rates;
      const {
        eth = 0,
        revenue = 0,
        gold = 0,
        adjustedUsdc = 0,
        stable = 0,
        total = 0
      } = balances;

      const totalInr = total * usdToInr;
      const ethInr = eth * ethToInr;
      const stableInr = stable * usdToInr;
      const goldInr = gold * usdToInr;
      const revenueInr = revenue * usdToInr;
      const adjUsdcInr = adjustedUsdc * usdToInr;

      vault.innerHTML = `
        <div><b>YGSG Vault</b></div>
        <div style="color:#9ca3af;">Updated at ${formatDate(updatedAt)}</div>
        <div style="color:#22c55e;margin:12px 0;font-weight:bold;font-size:32px;">
          ${formatINR(totalInr)}
        </div>

        <div><b>Ethereum</b></div>
        <div>${formatINR(ethInr)} - ${Number(eth).toFixed(2)} ETH</div>
        ${GAP}

        <div><b>Stablecoins</b></div>
        <div>${formatINR(stableInr)} - ${formatUSD(stable)}</div>
        ${GAP}

        <!-- <div><b>Gold</b></div>
        <div>${formatINR(goldInr)} - ${formatUSD(gold)}</div>
        ${GAP} -->

        <div><b>Hey Revenue</b></div>
        <div>${formatINR(revenueInr)} - ${formatUSD(revenue)}</div>
        ${GAP}

        <div><b>Adjusted USDC</b></div>
        <div>${formatINR(adjUsdcInr)} - ${formatUSD(adjustedUsdc)}</div>
      `;
    } catch (err) {
      vault.innerHTML = `
        <div><b>YGSG Vault</b></div>
        <div style="color:#ef4444;">Failed to load data</div>
      `;
    }
  }

  loadVault();
  setInterval(loadVault, 5000);
});
