# WattWise

[![WattWise home energy analyzer](preview.svg)](https://wattwise-home-ash27.roomycurio256.chatgpt.site/?view=home)

[Open the live demo](https://wattwise-home-ash27.roomycurio256.chatgpt.site/?view=home)

A browser-based home electricity analyzer for estimating costs, comparing appliance schedules and downloading reports.

## Try the demo

Open index.html in a modern browser. Choose **Login → Login as guest**. The email and password are static placeholders. There is no authentication or account protection.

For local development, run `python3 -m http.server 8080` in the project folder and open http://localhost:8080.

## Features

- Add appliances, quantities, watts and average daily run times.
- Compare calendar-month estimates, budgets and what-if scenarios.
- Export daily, weekly and monthly PDFs locally or use the print dialog.
- Explore optional Home Assistant and SmartThings connections for supported sensors. Alexa devices require Home Assistant. Models, permissions and browser network restrictions affect availability.

## Calculation and storage

Daily kWh = watts × quantity × daily hours / 1000. The cost estimate uses a flat per-unit rate in INR and excludes taxes and fixed charges. Device intervals stay separate from estimates. Data collection requires an active tab.

Schedules and readings use browser local storage. Anyone with access to that browser profile can view them. Exit demo does not erase data. Use sample data on shared devices. Never commit credentials or access tokens. For real devices use a trusted, isolated deployment and minimum permissions.

## Design assets

The landing page uses [bulb.webp](bulb.webp) and [home.webp](home.webp). Fonts, icons, the PDF library and license notices are included locally.

## GitHub Pages

Upload the contents of this folder to the repository root. In Settings → Pages, choose Deploy from a branch, main, / (root), then Save. No build, server, or API key is required to use the demo.

Built with HTML, CSS and JavaScript. Local dependencies include jsPDF, Lucide, Inter and Unbounded. See licenses.txt for third-party notices.
