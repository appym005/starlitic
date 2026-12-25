const MAX_BODY_BYTES = 32 * 1024;

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

function generateInquiryRef() {
  const random = new Uint32Array(1);
  crypto.getRandomValues(random);
  const code = 100000 + (random[0] % 900000);
  return `STL-${code}`;
}

export async function onRequestGet({ env }) {
  if (!env.DB) {
    return jsonResponse({ ok: false, error: "D1 binding DB is not configured." }, 500);
  }
  return jsonResponse({ ok: true, binding: "DB", table: "inquiries" });
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) {
    return jsonResponse({ ok: false, error: "Database binding is not configured." }, 500);
  }

  let data;
  try {
    const raw = await request.text();
    const byteLength = new TextEncoder().encode(raw).length;
    if (byteLength > MAX_BODY_BYTES) {
      return jsonResponse({ ok: false, error: "Payload too large." }, 413);
    }
    data = raw ? JSON.parse(raw) : {};
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
  }

  // Honeypot anti-spam check
  if (typeof data._gotcha === "string" && data._gotcha.trim().length > 0) {
    return jsonResponse({ ok: true, inquiryRef: "STL-000000" }, 200);
  }

  const fullName = typeof data.name === "string" ? data.name.trim() : "";
  const workEmail = typeof data.email === "string" ? data.email.trim() : "";
  const company = typeof data.company === "string" ? data.company.trim() : "";
  const serviceRequired = typeof data.service === "string" ? data.service.trim() : "";
  const budget = typeof data.budget === "string" ? data.budget.trim() : "";
  const timeline = typeof data.timeline === "string" ? data.timeline.trim() : "";
  const projectDetails = typeof data.message === "string" ? data.message.trim() : "";

  if (!fullName) {
    return jsonResponse({ ok: false, error: "Full name is required." }, 400);
  }
  if (!workEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail)) {
    return jsonResponse({ ok: false, error: "A valid work email is required." }, 400);
  }
  if (!serviceRequired) {
    return jsonResponse({ ok: false, error: "Service required is missing." }, 400);
  }
  if (!projectDetails) {
    return jsonResponse({ ok: false, error: "Project details are required." }, 400);
  }

  const inquiryRef = generateInquiryRef();

  try {
    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS inquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        inquiry_ref TEXT NOT NULL,
        full_name TEXT NOT NULL,
        work_email TEXT NOT NULL,
        company TEXT,
        service_required TEXT NOT NULL,
        budget TEXT,
        timeline TEXT,
        project_details TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `).run();

    await env.DB.prepare(`
      INSERT INTO inquiries (
        inquiry_ref,
        full_name,
        work_email,
        company,
        service_required,
        budget,
        timeline,
        project_details
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
      .bind(
        inquiryRef,
        fullName,
        workEmail,
        company || null,
        serviceRequired,
        budget || null,
        timeline || null,
        projectDetails
      )
      .run();

    return jsonResponse({ ok: true, inquiryRef }, 201);
  } catch (err) {
    return jsonResponse({ ok: false, error: "Failed to save inquiry." }, 500);
  }
}
