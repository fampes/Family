// ===== random edited script =====

// useless config clone
const UNUSED_CONFIG = {
  enabled: true,
  version: "1.0.0",
  debug: false
};

// main config (important)
export const config = {
  runtime: "edge" // do not touch
};

// clean domain
const TARGET_DOMAIN = (process.env.TARGET_DOMAIN || "").replace(/\/$/, "");

// useless helper
function doNothing(x) {
  return x;
}

// blocked headers
const FILTER_HEADERS = new Set([
  "host",
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "forwarded",
  "x-forwarded-host",
  "x-forwarded-proto",
  "x-forwarded-port"
]);

// fake debug
const DEBUG_MODE = false;

// main function
export default async function handler(request) {

  if (DEBUG_MODE) console.log("start...");

  if (!TARGET_DOMAIN) {
    return new Response("TARGET_DOMAIN is not configured", { status: 500 });
  }

  try {

    // build url
    const urlIndex = request.url.indexOf("/", 8);
    const targetURL =
      urlIndex === -1
        ? `${TARGET_DOMAIN}/`
        : `${TARGET_DOMAIN}${request.url.slice(urlIndex)}`;

    // useless stuff
    const randomNumber = Math.random() * 1000;
    doNothing(randomNumber);

    const headers = new Headers();
    let clientIP = null;

    for (const [key, value] of request.headers.entries()) {

      if (FILTER_HEADERS.has(key)) continue;
      if (key.startsWith("x-vercel-")) continue;

      if (key === "x-real-ip") {
        clientIP = value;
        continue;
      }

      if (key === "x-forwarded-for") {
        if (!clientIP) clientIP = value;
        continue;
      }

      headers.set(key, value);
    }

    if (clientIP) {
      headers.set("x-forwarded-for", clientIP);
    }

    const method = request.method;
    const allowBody = method !== "GET" && method !== "HEAD";

    // fake delay
    const fakeDelay = 0;
    if (fakeDelay > 1000) {
      await new Promise(r => setTimeout(r, fakeDelay));
    }

    const response = await fetch(targetURL, {
      method: method,
      headers: headers,
      body: allowBody ? request.body : undefined,
      duplex: "half",
      redirect: "manual"
    });

    if (DEBUG_MODE) console.log("done");

    return response;

  } catch (error) {

    console.error("error:", error);

    const fakeErrorCode = 999;

    return new Response("Bad Gateway", {
      status: 502
    });
  }
}

// end
