import { NextResponse } from "next/server";

const BACKEND_URI = "https://www.readeon.com/api";

type UninstallFeedbackRequest = {
  feedback?: string;
  email?: string;
  browser?: string;
  extension?: string;
  extensionSlug?: string;
};

export async function POST(request: Request) {
  let body: UninstallFeedbackRequest;
  try {
    body = (await request.json()) as UninstallFeedbackRequest;
  } catch {
    return NextResponse.json({ message: "Invalid request payload." }, { status: 400 });
  }

  const fields = ["feedback", "email", "browser", "extension", "extensionSlug"] as const;
  if (!body || typeof body !== "object" || Array.isArray(body) || fields.some((field) => body[field] != null && typeof body[field] !== "string")) {
    return NextResponse.json({ message: "Invalid request payload." }, { status: 400 });
  }

  const feedback = (body.feedback ?? "").trim();
  const email = (body.email ?? "").trim();
  const browser = (body.browser ?? "unknown").trim() || "unknown";
  const extension = (body.extension ?? "").trim();
  const extensionSlug = (body.extensionSlug ?? "").trim();

  if (!feedback) {
    return NextResponse.json({ message: "Feedback is required." }, { status: 400 });
  }
  if (!extension) {
    return NextResponse.json(
      { message: "Missing extension identity. Please reopen this page from the uninstall link." },
      { status: 400 }
    );
  }

  const payload = {
    // Prefix keeps uninstall rows identifiable in the feedback DB / admin UI.
    feedback: `[Uninstall feedback${extensionSlug ? ` · ${extensionSlug}` : ""}]\n${feedback}`,
    email: email || null,
    browser,
    extension,
    extensionSlug: extensionSlug || null,
    source: "uninstall",
  };

  try {
    const response = await fetch(`${BACKEND_URI}/feedbacks/gpt-feedback`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-From-Extension": "true",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { message: "Something went wrong while sending your feedback. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json(
      { message: "Something went wrong while sending your feedback. Please try again." },
      { status: 500 }
    );
  }
}
