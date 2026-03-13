// ==UserScript==
// @name         Steam Sale Checker (HTML-based)
// @namespace    steam-sale-checker-html
// @version      2.0
// @description  Check Steam sale status by scraping store pages
// @match        https://store.steampowered.com/*
// @grant        GM.xmlHttpRequest
// @grant        GM_addStyle
// @connect      store.steampowered.com
// @run-at       document-end
// ==/UserScript==

(function () {
    'use strict';

    const panel = document.createElement("div");
    panel.id = "steam-sale-checker";
    panel.innerHTML = `
        <b>🎮 Steam Sale Checker</b><br><br>
        <textarea id="appidInput" rows="3"
            placeholder="One AppID per line&#10;570&#10;1091500"
            style="width:100%; padding:5px;"></textarea>
        <button id="checkBtn" style="margin-top:6px;">Check Sale</button>
        <div id="results" style="margin-top:8px"></div>
    `;
    document.body.appendChild(panel);

    GM_addStyle(`
        #steam-sale-checker {
            position: fixed;
            top: 20px;
            right: 20px;
            background: #171a21;
            color: #c7d5e0;
            padding: 12px;
            border-radius: 6px;
            font-size: 13px;
            z-index: 99999;
            width: 320px;
            box-shadow: 0 0 10px rgba(0,0,0,.6);
            font-family: Arial, sans-serif;
        }
        #steam-sale-checker button {
            width: 100%;
            padding: 6px;
            cursor: pointer;
        }
    `);

    document.getElementById("checkBtn").onclick = async () => {
        const ids = document.getElementById("appidInput").value
            .split(/\s+/)
            .filter(x => /^\d+$/.test(x));

        const results = document.getElementById("results");
        results.innerHTML = "";

        for (const id of ids) {
            results.innerHTML += `⏳ ${id}...<br>`;

            GM.xmlHttpRequest({
                method: "GET",
                url: `https://store.steampowered.com/app/${id}/`,
                onload: res => {
                    const html = res.responseText;

                    if (!html || html.includes("Age Check")) {
                        results.innerHTML += `⚠️ ${id}: Age check / restricted<br>`;
                        return;
                    }

                    const nameMatch = html.match(/<div class="apphub_AppName">([^<]+)<\/div>/);
                    const discountMatch = html.match(/discount_pct">(-?\d+)%</);
                    const priceMatch = html.match(/discount_final_price">([^<]+)</);

                    const name = nameMatch ? nameMatch[1] : `AppID ${id}`;

                    if (discountMatch && priceMatch) {
                        results.innerHTML += `
                            🟢 <b>${name}</b><br>
                            💸 ${discountMatch[1]} off<br>
                            💰 ${priceMatch[1]}<br><br>
                        `;
                    } else {
                        results.innerHTML += `⚪ ${name} (No sale)<br>`;
                    }
                },
                onerror: () => {
                    results.innerHTML += `❌ ${id}: Failed<br>`;
                }
            });
        }
    };
})();
