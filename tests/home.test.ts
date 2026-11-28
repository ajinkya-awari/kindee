import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import Home from "../app/page";

test("the diary opens on the reference chat layout with real navigation and confirm-only entry points", () => {
  const html = renderToStaticMarkup(createElement(Home));
  for (const label of ["Your food diary", "Wellness score", "Meals", "Groceries", "Chat with KinDee",
    "Dictate", "Scan barcode", "Coming soon", "Send", "Browse catalogue", "Today’s entries",
    "Add meal", "Swaps", "Ask", "Join the KinDee pilot"]) expect(html).toContain(label);
  expect(html.indexOf("Your food diary")).toBeLessThan(html.indexOf("Chat with KinDee"));
  expect(html.indexOf("Chat with KinDee")).toBeLessThan(html.indexOf("Browse catalogue"));
  expect(html.indexOf("Browse catalogue")).toBeLessThan(html.indexOf("Today’s entries"));
});
