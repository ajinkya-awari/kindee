import type { CallToolResult } from "@modelcontextprotocol/server";
import { createMcpHandler } from "mcp-handler";
import {
  interpretInput, interpretMeal, listFoods, listInput, mealInput, scoreMeal, suggestSwaps,
} from "../../../lib/mcp-tools";

const guidance = "Wellness guidance only. Nutrition values and prices are estimates. Not medical advice.";
const tools = [
  {
    name: "interpret_meal", inputSchema: interpretInput, run: interpretMeal,
    description: "Match Thai or English meal text to catalogue food IDs and servings. Missing quantities default to one serving. Returns unmatched phrases and ambiguous matches.",
  },
  {
    name: "score_meal", inputSchema: mealInput, run: scoreMeal,
    description: "Calculate sodium (mg), sugar (g), kcal, component points and the 0–100 Sodium & Sugar Score for the supplied items.",
  },
  {
    name: "suggest_swaps", inputSchema: mealInput, run: suggestSwaps,
    description: "Preview same-family swaps at equivalent servings within KinDee’s price cap. Each projected score replaces only the indicated item. Prices in THB and nutrient changes cover the full portion.",
  },
  {
    name: "list_foods", inputSchema: listInput, run: listFoods,
    description: "Find up to 30 catalogue foods by Thai name, English name or alias. Omit the query to browse. Prices in satang and nutrients are per standard serving.",
  },
];

const handler = createMcpHandler((server) => {
  for (const tool of tools) {
    server.registerTool(tool.name, {
      description: `${tool.description} ${guidance}`,
      inputSchema: tool.inputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    }, (input: unknown): CallToolResult => {
      const result = tool.run(input);
      return { structuredContent: result, content: [{ type: "text", text: JSON.stringify(result) }] };
    });
  }
}, { serverInfo: { name: "KinDee", version: "0.1.0" }, maxSubscriptions: 0, telemetry: false });

export { handler as GET, handler as POST };
