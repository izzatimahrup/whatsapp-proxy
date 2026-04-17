// main.ts
// Deno Deploy proxy for GoWA WhatsApp API

async function handleRequest(request: Request): Promise<Response> {
  // Handle CORS preflight request (what your browser sends first)
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }

  // Your frontend must send a POST request
  if (request.method !== "POST") {
    return new Response("Method not allowed. Please use POST.", { status: 405 });
  }

  try {
    // 1. Receive data from your frontend
    const { phone, message }: { phone: string; message: string } = await request.json();

    // 2. Configure GoWA credentials (stored safely on the server)
    const GOWA_URL = "https://gowa.sapotlokal.my";
    const GOWA_DEVICE_ID = "6fbed995-3db4-40a6-a41d-d6997ad3a2f5";
    const auth = btoa("admin:Gowa@850522");

    console.log(`Sending WhatsApp to: ${phone}`);

    // 3. Call the actual GoWA API
    const gowaResponse = await fetch(`${GOWA_URL}/send/message`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
        "X-Device-Id": GOWA_DEVICE_ID,
      },
      body: JSON.stringify({ phone, message }),
    });

    const data = await gowaResponse.json();

    // 4. Return the result to your frontend
    return new Response(JSON.stringify(data), {
      status: gowaResponse.status,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("Proxy Error:", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }
}

// This starts the server
Deno.serve(handleRequest);
