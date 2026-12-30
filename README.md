<img src="banner.png" width="100%" alt="Ashutosh • Full-stack developer and electronics enthusiast">

I build web apps and work on electronics. My projects include **WattWise**, a home energy analyzer, and **HYWAIZ**, a roadside assistance demo.

## WattWise

<img src="wattwise-preview.svg" width="100%" alt="WattWise home electricity analyzer with a glass LED bulb">

[Browse the source code](https://github.com/ashu27may2004-max/WattWise)

Change an appliance’s daily run time to see how it affects the monthly bill. Compare costs against a budget and download daily, weekly or monthly PDF reports. Choose **Login → Login as guest** to try it without an account.

## HYWAIZ

<a href="https://github.com/ashu27may2004-max/HYWAIZ-Showcase"><img src="hywaiz-preview.svg" width="100%" alt="HYWAIZ concept preview showing a service partner on the way to a driver"></a>

[View the HYWAIZ showcase →](https://github.com/ashu27may2004-max/HYWAIZ-Showcase)

<details>
<summary><b>Inside HYWAIZ</b></summary>

A driver can send a photo of the problem so the service partner knows what tools to bring. The operations team can follow the request, switch partners and reply to support tickets.

The demo stores data in JSON. I’ve also defined a PostgreSQL schema with Prisma. The source code is private.

</details>

## Tech stack

<p><img src="stack/typescript.svg" width="164" alt="TypeScript"> <img src="stack/nextdotjs.svg" width="164" alt="Next.js 14"> <img src="stack/react.svg" width="164" alt="React"> <img src="stack/tailwindcss.svg" width="164" alt="Tailwind CSS"><br>
<img src="stack/nodedotjs.svg" width="164" alt="Node.js"> <img src="stack/zod.svg" width="164" alt="Zod"> <img src="stack/prisma.svg" width="164" alt="Prisma"> <img src="stack/postgresql.svg" width="164" alt="PostgreSQL"><br>
<img src="stack/leaflet.svg" width="164" alt="Leaflet"> <img src="stack/threedotjs.svg" width="164" alt="Three.js"> <img src="stack/lucide.svg" width="164" alt="Lucide"> <img src="stack/postcss.svg" width="164" alt="PostCSS"><br>
<img src="stack/autoprefixer.svg" width="164" alt="Autoprefixer"> <img src="stack/eslint.svg" width="164" alt="ESLint"> <img src="stack/git.svg" width="164" alt="Git"> <img src="stack/github.svg" width="164" alt="GitHub"><br>
<img src="stack/javascript.svg" width="164" alt="JavaScript"> <img src="stack/html5.svg" width="164" alt="HTML5"> <img src="stack/css3.svg" width="164" alt="CSS3"> <img src="stack/jspdf.svg" width="164" alt="jsPDF"><br>
<img src="stack/webgl.svg" width="164" alt="WebGL"> <img src="stack/blender.svg" width="164" alt="Blender"> <img src="stack/pwa.svg" width="164" alt="PWA"> <img src="stack/websocket.svg" width="164" alt="WebSocket"></p>

- **WattWise** uses Three.js and WebGL for the interactive home, Blender for appliance artwork and a service worker for offline access. It reads compatible sensors through the Home Assistant WebSocket API.
- **HYWAIZ** uses Next.js and TypeScript for the assistance workflow, React Leaflet for maps and React Three Fiber for 3D vehicles.

<details>
<summary>Libraries, browser APIs and integrations</summary>

- **Maps** · React Leaflet
- **Animation and 3D** · Framer Motion, React Three Fiber and Drei
- **Authentication** · jose
- **Typography** · Inter, Space Grotesk and Unbounded
- **Browser APIs** · Canvas 2D, Web Storage, Fetch, WebSocket and Pointer Events
- **Offline support** · Service workers, Cache API and Web App Manifest
- **Device integrations** · Home Assistant and SmartThings for compatible sensors

</details>
