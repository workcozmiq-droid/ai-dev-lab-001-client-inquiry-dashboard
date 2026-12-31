import { describe, expect, test } from "bun:test";
import { firstInvalidField, summarizeErrors, validateInquiry } from "./validate";

const valid = {
  name: "Ann Lee",
  company: "Acme",
  email: "ann@acme.example",
  service: "SEO audit",
  receivedDate: "2026-12-01",
};

describe("validateInquiry", () => {
  test("accepts valid input and trims", () => {
    const r = validateInquiry({ ...valid, name: "  Ann Lee  " });
    expect(r.ok).toBe(true);
    expect(r.value.name).toBe("Ann Lee");
  });

  test.each(["name", "company", "email", "service"] as const)("%s is required", (k) => {
    const r = validateInquiry({ ...valid, [k]: "   " });
    expect(r.ok).toBe(false);
    expect(r.errors[k]).toBeDefined();
  });

  test("length boundaries", () => {
    expect(validateInquiry({ ...valid, name: "A" }).errors.name).toBeDefined();
    expect(validateInquiry({ ...valid, name: "Ab" }).errors.name).toBeUndefined();
    expect(validateInquiry({ ...valid, name: "a".repeat(80) }).errors.name).toBeUndefined();
    expect(validateInquiry({ ...valid, name: "a".repeat(81) }).errors.name).toBeDefined();
  });

  test("email format", () => {
    expect(validateInquiry({ ...valid, email: "nope" }).errors.email).toBeDefined();
    expect(validateInquiry({ ...valid, email: "a@b" }).errors.email).toBeDefined();
  });

  test("date: blank ok, malformed or impossible rejected", () => {
    expect(validateInquiry({ ...valid, receivedDate: "" }).ok).toBe(true);
    expect(validateInquiry({ ...valid, receivedDate: "12/01/2026" }).errors.receivedDate).toBeDefined();
    expect(validateInquiry({ ...valid, receivedDate: "2026-02-30" }).errors.receivedDate).toBeDefined();
  });
});

describe("error focus and announcement", () => {
  test("picks the first invalid field in form order", () => {
    expect(firstInvalidField({ service: "x", company: "y" })).toBe("company");
    expect(firstInvalidField({})).toBeUndefined();
    expect(firstInvalidField({ name: undefined, email: "x" })).toBe("email");
  });

  test("summarizes count and messages in order", () => {
    expect(summarizeErrors({})).toBe("");
    expect(summarizeErrors({ email: "Email is required" })).toBe(
      "1 field needs attention. Email is required.",
    );
    expect(summarizeErrors({ company: "B", name: "A" })).toBe("2 fields need attention. A. B.");
  });
});
