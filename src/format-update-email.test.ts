import { test, expect } from "@playwright/test";
import { formatUpdateEmail } from "./format-update-email.mjs";

test("subject line includes the client name", () => {
  const { subject } = formatUpdateEmail({ clientName: "Acme Co", changes: [] });
  expect(subject).toBe("Your Acme Co website has been updated");
});

test("renders a table row for each changed package with old and new versions", () => {
  const { html } = formatUpdateEmail({
    clientName: "Acme Co",
    changes: [{ name: "astro", from: "^6.0.0", to: "^6.1.9" }],
  });

  expect(html).toContain("astro");
  expect(html).toContain("^6.0.0");
  expect(html).toContain("^6.1.9");
});

test("renders one row per change when there are multiple changes", () => {
  const { html } = formatUpdateEmail({
    clientName: "Acme Co",
    changes: [
      { name: "astro", from: "^6.0.0", to: "^6.1.9" },
      { name: "typescript", from: "^5.9.0", to: "^5.9.3" },
    ],
  });

  expect((html.match(/class="change-row"/g) ?? []).length).toBe(2);
});

test("includes a why-it-matters explanation mentioning security", () => {
  const { html } = formatUpdateEmail({ clientName: "Acme Co", changes: [] });
  expect(html.toLowerCase()).toContain("security");
});

test("notes the update was tested manually and invites a reply if something looks wrong", () => {
  const { html } = formatUpdateEmail({ clientName: "Acme Co", changes: [] });
  const normalized = html.toLowerCase().replace(/\s+/g, " ");
  expect(normalized).toContain("tested manually");
  expect(normalized).toContain("replying to this email");
});
