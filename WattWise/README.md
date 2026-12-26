# WattWise

![WattWise home electricity analyzer](preview.svg)

**Which appliance costs the most to run, and how much could a small change save?** WattWise turns appliance wattage and daily run times into an electricity budget in Indian rupees. You can try a different schedule, compare months and export a PDF. If you have compatible meters, you can also review the energy recorded while they were connected.

[Quick start](#quick-start) · [Flowchart](#how-it-works) · [Calculations](#worked-example) · [Device setup](#connected-devices) · [Reports](#reports) · [Source files](#source-files)

## Quick start

1. Download the repository and open the `WattWise` folder. Keep the images, scripts, fonts and styles together.
2. Open [index.html](index.html) in a modern browser. No package installation, account or API key is needed for the sample data.
3. Select **Login → Login as guest**. The displayed credentials are placeholders. The guest screen provides no access control.
4. Open **Overview** to see sample data. In **Simulator**, move the AC slider from 8 to 6 hours. Compare the result with the [worked example](#worked-example).
5. Choose **Reset** to discard the trial. **Apply hours** changes the schedule for the entire selected month.

For a consistent local browser origin, run these commands from the repository root with Python 3 installed.

```sh
cd WattWise
python3 -m http.server 8080 --bind 127.0.0.1
```

Open `127.0.0.1:8080` in your browser. Use the same address and browser profile to return to saved data.

## How it works

```mermaid
flowchart TD
    A["Enter as guest"] --> B["Load saved data or sample home"]
    B --> C["Enter appliances, rate and budget"]
    C --> D["Calculate daily kWh and monthly cost"]
    D --> E["Review charts and budget"]
    E --> F["Try different hours"]
    F --> G{"Apply changes?"}
    G -->|Yes| C
    G -->|No| H["Keep saved schedule"]
    B --> I["Optional device connection"]
    I --> J["Select power or energy sensors"]
    J --> K["Record valid intervals by day"]
    D --> L["Choose report period"]
    H --> L
    K --> L
    L --> M["Show estimates and readings separately"]
    M --> N["Download PDF or print"]
```

The two paths answer different questions. A schedule projects a full period from typical daily usage. A connected sensor covers only the intervals WattWise observed. Adding both could count the same appliance twice.

## Set up your own home

| Screen | What to do |
| --- | --- |
| Overview | Choose **Start fresh** to clear sample months, including changes made to those examples. Enter your flat rate in ₹/kWh and monthly budget. |
| Appliances | Add a name, watts per unit, daily operating hours and quantity. Edit or delete individual entries. |
| Overview charts | Check the six-month trend, switch between kWh and INR and identify the largest appliance shares. |
| Simulator | Compare a trial schedule against the saved one before applying changes. |
| History | Reopen a saved month. Selecting a new month from the calendar copies the current settings and appliances into it. |
| Devices | Find a compatible platform and select the readings you want to monitor. |
| Reports | Choose a period and date, review the data coverage and export a copy. |

## Worked example

One unit of electricity equals **1 kWh**. Watts measure power, while kilowatt-hours measure energy used over time.

- **Daily energy** = watts per appliance × quantity × hours per day ÷ 1,000
- **Monthly energy** = sum of daily appliance energy × days in the selected month
- **Estimated cost** = energy in kWh × flat rate in ₹/kWh
- **Savings** = saved schedule cost − trial schedule cost

For a 30-day month at ₹8 per kWh, the sample household gives these results.

| Appliance | Quantity | Watts each | Hours/day | Monthly kWh | Cost |
| --- | ---: | ---: | ---: | ---: | ---: |
| Air conditioner | 1 | 1,500 | 8 | 360 | ₹2,880 |
| Ceiling fan | 3 | 75 | 10 | 67.5 | ₹540 |
| Refrigerator | 1 | 200 | 8 | 48 | ₹384 |
| Television | 1 | 100 | 4 | 12 | ₹96 |
| LED bulb | 5 | 10 | 6 | 9 | ₹72 |
| **Total** | | | | **496.5** | **₹3,972** |

Reducing AC use by two hours saves 1.5 kW × 2 hours × 30 days = **90 kWh**, or **₹720**. The revised estimate is **₹3,252**. For a 31-day month, the same change saves ₹744.

The calculation uses the actual calendar length and a flat tariff. Slab pricing, fixed charges, taxes and subsidies are excluded. For appliances that cycle on and off, use representative power and operating hours. The refrigerator row illustrates equivalent run time.

## Connected devices

Wi-Fi connectivity alone does not guarantee a power or energy sensor. Check the model and the readings exposed by its integration.

| Connection | Setup | What WattWise can read |
| --- | --- | --- |
| Home Assistant | Pair the appliance in Home Assistant first. In Devices, enter your trusted server’s HTTPS address and a Home Assistant access token. | Compatible sensor values and appliance states over WebSocket |
| Samsung SmartThings | Choose SmartThings and provide a personal token with device list and read permissions. | Supported power, energy and operating states through the REST API |
| Amazon Alexa | Add Alexa Devices in Home Assistant, then choose **Alexa via Home Assistant** and select exposed entities. | Available device states and sensors. An appliance integration or separate meter may be needed for electricity usage. |

### How readings become energy totals

WattWise requests a refresh about every 60 seconds while connected. Two valid samples from the same sensor are needed to record an interval.

```mermaid
flowchart TD
    A["Read selected sensor"] --> B{"Reading type"}
    B -->|Status| C["Display only"]
    B -->|Power or energy| D["Normalize to W or kWh"]
    D --> E{"Valid pair on the same day within 150 seconds?"}
    E -->|No| F["Skip interval"]
    E -->|Yes| G{"Sensor unit"}
    G -->|W| H["Average the two power readings and multiply by elapsed hours"]
    H --> I["Divide Wh by 1,000"]
    G -->|kWh| J["Subtract previous counter value"]
    J --> K{"Counter decreased?"}
    K -->|Yes| F
    K -->|No| L["Save energy and duration per sensor per day"]
    I --> L
```

For example, consecutive readings of 900 W and 1,100 W one minute apart give an average of 1,000 W. That interval contributes about **0.01667 kWh**. A cumulative meter rising from 12.40 to 12.55 kWh contributes **0.15 kWh**.

Keep the tab active while collecting readings. WattWise skips long gaps, midnight crossings and counter resets. Reports list sensors individually because a whole-home meter and a plug meter can overlap.

## Reports

| Period | Date range |
| --- | --- |
| Daily | Selected local calendar day |
| Weekly | Monday through Sunday containing the selected date |
| Monthly | First through last day of the selected month |

A week crossing two months uses the schedule and rate saved for each day’s month. Missing schedules reduce the coverage count. A partial meter record should not be interpreted as a full day of use.

Choose **Download PDF** to generate the report locally. If the browser blocks the download, use **Open PDF in a new tab** or **Print / Save as PDF**. A report uses saved schedules, so apply any simulator changes you want included.

## Source files

WattWise uses HTML, CSS and vanilla JavaScript. The browser handles calculations, charts, storage and PDF generation.

| File | Responsibility |
| --- | --- |
| [index.html](index.html) | Page structure and script loading |
| [style.css](style.css) | Responsive layout, monochrome theme and print styles |
| [app.js](app.js) | Navigation, appliance editing, calculations, charts, budget and simulator |
| [account.js](account.js) | Guest screen, privacy information, file downloads and printing |
| [devices.js](devices.js) | Brand search, Fetch and WebSocket connections, sensor units and refresh cycle |
| [reports.js](reports.js) | In-app guide, interval logging, calendar ranges, summaries and PDF layout |
| [bulb.webp](bulb.webp), [home.webp](home.webp), [preview.svg](preview.svg) | Landing page, dashboard and GitHub preview artwork |
| [font.woff2](font.woff2), [display.woff2](display.woff2) | Local Inter and Unbounded fonts |
| [lucide.min.js](lucide.min.js), [jspdf.umd.min.js](jspdf.umd.min.js) | Icons and PDF generation. See [license notices](licenses.txt). |

## Storage and privacy

- The browser stores monthly schedules and daily sensor totals under the local storage key `wattwise1`. Data stays with the current browser profile and site origin.
- **Exit demo** disconnects devices and leaves saved records in place. Anyone using the same browser profile can view them. Export important reports before clearing site data.
- Use sample data on shared devices. For real integrations, use a trusted deployment and minimum permissions. Device tokens stay in memory during the connection. Never put tokens in source files, screenshots or Git commits.

## Checks you can run

| Test | Expected result |
| --- | --- |
| Enter one 100 W TV at 4 hours/day and ₹8/kWh | 0.4 kWh and ₹3.20 per day |
| Use the same TV in February 2028 | 29 days, 11.6 kWh and ₹92.80 |
| Enter 25 hours for a single day | The form prevents saving |
| Change a slider and press Reset | The saved schedule is unchanged |
| Choose 1 January 2027 in Weekly reports | 28 December 2026 through 3 January 2027 |
| Select a status-only device | The status appears without an invented kWh value |

**Testing scope:** Simulated device responses were used to check the connection logic. Physical appliance compatibility still depends on hardware, permissions and browser network access.
