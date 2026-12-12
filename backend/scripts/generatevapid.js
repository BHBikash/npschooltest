// Makes the pair of keys that notice alerts need. Run it ONCE, from the backend folder:
//   node scripts/generatevapid.js
// Then copy the three lines it prints into backend/.env (and into your host's settings when you go live).
// Keep the private key secret. If you ever change the keys, everyone has to turn alerts on again.
const webpush = require("web-push");

const keys = webpush.generateVAPIDKeys();

console.log("\nAdd these lines to backend/.env:\n");
console.log(`VAPID_PUBLIC_KEY=${keys.publicKey}`);
console.log(`VAPID_PRIVATE_KEY=${keys.privateKey}`);
console.log("VAPID_SUBJECT=mailto:npkgsnageshwari@gmail.com\n");
