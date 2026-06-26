import { describe, it, expect } from "vitest";
import { sanitizeHtml, sanitizeText } from "@/lib/sanitize";

describe("sanitizeHtml", () => {
  it("allows safe tags", () => {
    const input = "<b>bold</b> <i>italic</i> <em>emphasis</em> <strong>strong</strong>";
    const result = sanitizeHtml(input);
    expect(result).toBe(input);
  });

  it("allows links with href", () => {
    const input = '<a href="https://example.com">link</a>';
    const result = sanitizeHtml(input);
    expect(result).toContain('href="https://example.com"');
    expect(result).toContain("link</a>");
  });

  it("allows list tags", () => {
    const input = "<ul><li>item 1</li><li>item 2</li></ul>";
    const result = sanitizeHtml(input);
    expect(result).toContain("<ul>");
    expect(result).toContain("<li>");
  });

  it("allows paragraph and line break tags", () => {
    const input = "<p>paragraph</p><br>";
    const result = sanitizeHtml(input);
    expect(result).toContain("<p>");
    expect(result).toContain("<br>");
  });

  it("strips script tags", () => {
    const input = '<script>alert("xss")</script>Hello';
    const result = sanitizeHtml(input);
    expect(result).not.toContain("<script>");
    expect(result).toContain("Hello");
  });

  it("strips onerror event handlers", () => {
    const input = '<img onerror="alert(1)" src="x">';
    const result = sanitizeHtml(input);
    expect(result).not.toContain("onerror");
    expect(result).not.toContain("<img");
  });

  it("strips disallowed tags like div and span", () => {
    const input = "<div><span>content</span></div>";
    const result = sanitizeHtml(input);
    expect(result).not.toContain("<div>");
    expect(result).not.toContain("<span>");
    expect(result).toContain("content");
  });

  it("strips javascript: URIs in href", () => {
    const input = '<a href="javascript:alert(1)">click</a>';
    const result = sanitizeHtml(input);
    expect(result).not.toContain("javascript:");
  });

  it("handles empty string", () => {
    expect(sanitizeHtml("")).toBe("");
  });

  it("preserves plain text without tags", () => {
    const input = "Hello, world!";
    expect(sanitizeHtml(input)).toBe("Hello, world!");
  });
});

describe("sanitizeText", () => {
  it("strips all HTML tags", () => {
    const input = "<b>bold</b> <i>italic</i>";
    expect(sanitizeText(input)).toBe("bold italic");
  });

  it("strips script tags and their content", () => {
    const input = '<script>alert("xss")</script>safe text';
    const result = sanitizeText(input);
    expect(result).not.toContain("<script>");
    expect(result).toContain("safe text");
  });

  it("returns plain text unchanged", () => {
    const input = "Hello, world!";
    expect(sanitizeText(input)).toBe("Hello, world!");
  });

  it("handles empty string", () => {
    expect(sanitizeText("")).toBe("");
  });

  it("strips nested tags", () => {
    const input = "<div><p><b>nested</b></p></div>";
    expect(sanitizeText(input)).toBe("nested");
  });
});
