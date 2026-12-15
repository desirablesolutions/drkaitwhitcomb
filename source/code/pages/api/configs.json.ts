import { useConfiguration } from "@/hooks/useConfiguration";
import { settingGroupDescriptors } from "@/schemas";

export function GET() {
  const { footer, header, images, metadata, navigator, themes } = useConfiguration();
  const publicSchemas = Object.fromEntries(
    Object.entries(settingGroupDescriptors)
      .filter(([key]) => key !== "admin")
      .map(([key, desc]) => [
        key,
        {
          id: desc.id,
          label: desc.label,
          description: desc.description,
          fields: desc.fields,
        },
      ])
  );

  return new Response(
    JSON.stringify({
      configs: { footer, header, images, metadata, navigator, themes },
      schemas: publicSchemas,
    }),
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
}
