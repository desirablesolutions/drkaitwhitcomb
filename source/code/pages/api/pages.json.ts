import pages from "@/configs/pages";

export function GET() {
  return new Response(JSON.stringify(pages), {
    headers: {
      "Content-Type": "application/json",
    },
  });
}
