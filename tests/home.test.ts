import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

test("the home page renders the KinDee heading", async () => {
  const { default: Home } = await import("../app/page");

  expect(renderToStaticMarkup(createElement(Home))).toContain(
    "<h1>KinDee</h1>",
  );
});
