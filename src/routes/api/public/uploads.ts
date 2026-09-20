import { createFileRoute } from "@tanstack/react-router";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ADMIN_EMAIL = "youmrsfood@gmail.com";

type FirebaseAccountLookup = {
  users?: Array<{
    email?: string;
    emailVerified?: boolean;
  }>;
};

async function verifyAdminToken(request: Request) {
  const authorization = request.headers.get("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : "";

  if (!token) return false;

  const response = await fetch(
    "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=AIzaSyDdRms3eG0vo90zaKjugB1BrgGJuf1vrfg",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: token }),
    },
  );
  if (!response.ok) return false;

  const account = (await response.json()) as FirebaseAccountLookup;
  const user = account.users?.[0];

  return Boolean(
    user?.email?.toLowerCase() === ADMIN_EMAIL && user.emailVerified,
  );
}

function jsonResponse(body: object, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export const Route = createFileRoute("/api/public/uploads")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const path = new URL(request.url).searchParams.get("path");
        if (!path || !path.startsWith("uploads/")) {
          return new Response("Not found", { status: 404 });
        }

        const { supabaseAdmin } = await import(
          "@/integrations/supabase/client.server"
        );
        const { data, error } = await supabaseAdmin.storage
          .from("uploads")
          .download(path);

        if (error || !data) return new Response("Not found", { status: 404 });

        return new Response(data, {
          headers: {
            "Content-Type": data.type || "application/octet-stream",
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
      POST: async ({ request }) => {
        if (!(await verifyAdminToken(request))) {
          return jsonResponse({ success: false, error: "Please log in again before uploading." }, 401);
        }

        const formData = await request.formData();
        const image = formData.get("image");
        if (!(image instanceof File)) {
          return jsonResponse({ success: false, error: "No image file was selected." }, 400);
        }
        if (!ALLOWED_IMAGE_TYPES.has(image.type)) {
          return jsonResponse({ success: false, error: "Choose a JPG, PNG, or WebP image." }, 400);
        }
        if (image.size > MAX_IMAGE_BYTES) {
          return jsonResponse({ success: false, error: "Image must be 5 MB or smaller." }, 400);
        }

        const safeName = image.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const uniquePart = crypto.randomUUID();
        const path = `uploads/${Date.now()}-${uniquePart}-${safeName}`;
        const { supabaseAdmin } = await import(
          "@/integrations/supabase/client.server"
        );
        const { error } = await supabaseAdmin.storage.from("uploads").upload(path, image, {
          contentType: image.type,
          cacheControl: "31536000",
          upsert: false,
        });

        if (error) {
          console.error("Admin image upload failed:", error.message);
          return jsonResponse({ success: false, error: "Image upload failed. Please try again." }, 500);
        }

        const url = `/api/public/uploads?path=${encodeURIComponent(path)}`;
        return jsonResponse({ success: true, url, path });
      },
    },
  },
});