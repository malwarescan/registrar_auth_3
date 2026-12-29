export const dynamic = "force-static";

import { buildLlmsFullTxt } from "@/lib/llms";
import { llmsResponse } from "@/lib/ai/headers";

export function GET() {
  return llmsResponse(buildLlmsFullTxt());
}
