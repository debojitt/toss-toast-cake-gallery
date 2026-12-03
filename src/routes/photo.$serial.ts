import { createFileRoute } from "@tanstack/react-router";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("'", "&#39;");
}

function notFound() {
  return new Response("Cake photo not found.", { status: 404 });
}

export const Route = createFileRoute("/photo/$serial")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        if (!/^[0-9a-f]{8}$/.test(params.serial)) return notFound();

        const url = process.env["SUPABASE_URL"];
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        if (!url || !key) return new Response("Cake photo unavailable.", { status: 503 });

        const { makePublicClient } = await import("@/lib/shop.server");
        const db = makePublicClient(url, key);
        const { data: cakes, error } = await db
          .from("cake_images")
          .select("id, storage_path")
          .eq("is_active", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false })
          .limit(500);
        if (error || !cakes) return new Response("Cake photo unavailable.", { status: 503 });

        const matches = cakes.filter((cake) => cake.id.startsWith(params.serial));
        const cake = matches.length === 1 ? matches[0] : undefined;
        if (!cake) return notFound();

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: signedPhoto, error: signedError } = await supabaseAdmin.storage
          .from("toss-and-toast-cakes")
          .createSignedUrl(cake.storage_path, 60 * 60 * 24);
        const imageUrl = signedPhoto?.signedUrl;
        if (signedError || !imageUrl) return new Response("Cake photo unavailable.", { status: 503 });

        const photoUrl = escapeHtml(imageUrl);
        const title = escapeHtml(`Cake photo ${params.serial} | Toss & Toast`);
        const description = "A cake photo from Toss & Toast, ready for your next celebration.";
        const shortUrl = new URL(request.url);
        shortUrl.search = "";
        shortUrl.hash = "";
        const pageUrl = escapeHtml(shortUrl.toString());
        const imageType = cake.storage_path.toLowerCase().endsWith(".png")
          ? "image/png"
          : cake.storage_path.toLowerCase().endsWith(".webp")
            ? "image/webp"
            : "image/jpeg";

        const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="${pageUrl}">
    <meta property="og:image" content="${photoUrl}">
    <meta property="og:image:secure_url" content="${photoUrl}">
    <meta property="og:image:type" content="${imageType}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">
    <meta name="twitter:image" content="${photoUrl}">
    <style>body{margin:0}main{min-height:100vh;display:grid;place-items:center;padding:16px;box-sizing:border-box}img{display:block;max-width:100%;max-height:95vh;object-fit:contain}</style>
  </head>
  <body><main><img src="${photoUrl}" alt="Toss & Toast cake photo"></main></body>
</html>`;

        return new Response(html, {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});