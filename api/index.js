export const config = {
  runtime: "edge"
};

const TARGET_DOMAIN = (process.env.TARGET_DOMAIN || "").replace(/\/$/, "");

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

export default async function handler(request) {

  if (!TARGET_DOMAIN) {
    return new Response("TARGET_DOMAIN is not configured", { status: 500 });
  }

  try {

    const urlIndex = request.url.indexOf("/", 8);
    const targetURL =
      urlIndex === -1
        ? `${TARGET_DOMAIN}/`
        : `${TARGET_DOMAIN}${request.url.slice(urlIndex)}`;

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

    const response = await fetch(targetURL, {
      method: method,
      headers: headers,
      body: allowBody ? request.body : undefined,
      duplex: "half",
      redirect: "manual"
    });

    return response;

  } catch (error) {

    console.error("Fampes relay error:", error);

    return new Response("Bad Gateway", {
      status: 502
    });
  }
}
