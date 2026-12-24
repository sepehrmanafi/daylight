// Generates a VAPID key pair. Run once: npm run keys
// Public key -> wrangler.toml (VAPID_PUBLIC_KEY) and the app build (VITE_VAPID_PUBLIC_KEY).
// Private JWK -> Worker secret (VAPID_PRIVATE_JWK). Never commit it or paste it in chat.
const { subtle } = globalThis.crypto;
const pair = await subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
const jwk = await subtle.exportKey("jwk", pair.privateKey);
const raw = new Uint8Array(await subtle.exportKey("raw", pair.publicKey));
const publicKey = Buffer.from(raw).toString("base64url");
console.log("VAPID_PUBLIC_KEY=" + publicKey);
console.log("VAPID_PRIVATE_JWK=" + JSON.stringify(jwk));
