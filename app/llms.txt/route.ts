export const dynamic = "force-static";

import { buildLlmsTxt } from "@/lib/llms";
import { llmsResponse } from "@/lib/ai/headers";

export function GET() {
  return llmsResponse(buildLlmsTxt());
}
