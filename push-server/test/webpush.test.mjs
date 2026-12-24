import { test } from "node:test";
import assert from "node:assert/strict";
import { encryptPayload, b64uToBytes, bytesToB64u, concat, vapidAuthorization } from "../src/webpush.js";

const enc = new TextEncoder();
const dec = new TextDecoder();

async function hmac(key, data) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, data));
}
async function hkdf(salt, ikm, info, length) {
  const prk = await hmac(salt, ikm);
  return (await hmac(prk, concat(info, new Uint8Array([1])))).slice(0, length);
}

// Browser side: derives the same keys and decrypts the record.
async function decryptRecord(body, uaPrivate, uaPublic, authSecret) {
  const salt = body.slice(0, 16);
  const rs = new DataView(body.buffer, body.byteOffset + 16, 4).getUint32(0);
  const idlen = body[20];
  const asPublic = body.slice(21, 21 + idlen);
  const ct = body.slice(21 + idlen);
  const asKey = await crypto.subtle.importKey("raw", asPublic, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: asKey }, uaPrivate, 256));
  const ikm = await hkdf(authSecret, ecdh, concat(enc.encode("WebPush: info\0"), uaPublic, asPublic), 32);
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["decrypt"]);
  const padded = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonce }, key, ct));
  assert.equal(rs, 4096);
  assert.equal(padded[padded.length - 1], 2);
  return padded.slice(0, padded.length - 1);
}

test("encrypted payload decrypts with the subscription keys", async () => {
  const ua = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const uaPublic = new Uint8Array(await crypto.subtle.exportKey("raw", ua.publicKey));
  const auth = crypto.getRandomValues(new Uint8Array(16));
  const sub = { p256dh: bytesToB64u(uaPublic), auth: bytesToB64u(auth) };
  const msg = JSON.stringify({ title: "Daylight", body: "A gentle start for your little rituals." });
  const body = await encryptPayload(enc.encode(msg), sub);
  const plain = await decryptRecord(body, ua.privateKey, uaPublic, auth);
  assert.equal(dec.decode(plain), msg);
});

test("rejects malformed subscription keys", async () => {
  await assert.rejects(encryptPayload(enc.encode("x"), { p256dh: "AAAA", auth: "AAAA" }));
});

test("VAPID header is a signed ES256 token with the right audience", async () => {
  const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const jwk = await crypto.subtle.exportKey("jwk", pair.privateKey);
  const pub = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  const auth = await vapidAuthorization(
    "https://fcm.googleapis.com/fcm/send/abc",
    { publicKey: bytesToB64u(pub), privateJwk: jwk, subject: "mailto:test@example.com" },
    1000,
  );
  const m = /^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/.exec(auth);
  assert.ok(m, auth);
  const payload = JSON.parse(dec.decode(b64uToBytes(m[2])));
  assert.equal(payload.aud, "https://fcm.googleapis.com");
  assert.equal(payload.sub, "mailto:test@example.com");
  assert.equal(payload.exp, 1000 + 12 * 3600);
  const ok = await crypto.subtle.verify(
    { name: "ECDSA", hash: "SHA-256" },
    pair.publicKey,
    b64uToBytes(m[3]),
    enc.encode(m[1] + "." + m[2]),
  );
  assert.ok(ok);
});
