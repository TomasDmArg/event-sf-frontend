import {
  CONTACT_FIELDS,
  contactInputSchema,
  formDataToValues,
  zodFieldErrors,
} from "@/lib/contacts/schema";
import type { ContactInput } from "@/lib/contacts/types";

function values(overrides: Record<string, string> = {}) {
  return {
    first_name: "Ada",
    last_name: "Lovelace",
    email: "Ada@Example.com",
    phone: "",
    company: "",
    job_title: "",
    photo: "",
    address: "",
    city: "",
    state: "",
    postal_code: "",
    country: "",
    notes: "",
    ...overrides,
  };
}

describe("contactInputSchema", () => {
  it("lowercases the email and nulls out the blanks", () => {
    const parsed = contactInputSchema.parse(values());

    expect(parsed.email).toBe("ada@example.com");
    expect(parsed.phone).toBeNull();
    expect(parsed.notes).toBeNull();
  });

  it("trims what the user typed", () => {
    expect(contactInputSchema.parse(values({ company: "  Acme  " })).company).toBe(
      "Acme",
    );
  });

  it("requires the three fields the API requires", () => {
    const result = contactInputSchema.safeParse(
      values({ first_name: " ", last_name: "", email: "" }),
    );

    expect(result.success).toBe(false);
    expect(zodFieldErrors(result.error!)).toEqual({
      first_name: "First name is required",
      last_name: "Last name is required",
      email: "Email is required",
    });
  });

  it("rejects a malformed email", () => {
    const result = contactInputSchema.safeParse(values({ email: "not-an-email" }));
    expect(zodFieldErrors(result.error!).email).toBe("Enter a valid email address");
  });

  it("enforces the API's length limits", () => {
    const result = contactInputSchema.safeParse(
      values({ first_name: "a".repeat(101), postal_code: "9".repeat(21) }),
    );

    expect(zodFieldErrors(result.error!)).toEqual({
      first_name: "First name must be 100 characters or fewer",
      postal_code: "Postal code must be 20 characters or fewer",
    });
  });

  it("accepts a valid photo data URL and nulls a blank one", () => {
    expect(
      contactInputSchema.parse(values({ photo: "data:image/webp;base64,AAAA" })).photo,
    ).toBe("data:image/webp;base64,AAAA");
    expect(contactInputSchema.parse(values({ photo: "" })).photo).toBeNull();
  });

  it("rejects a photo that isn't a data URL", () => {
    const result = contactInputSchema.safeParse(values({ photo: "not-a-data-url" }));
    expect(zodFieldErrors(result.error!).photo).toBe("Photo must be a valid image");
  });

  it("rejects an oversized photo", () => {
    const oversized = `data:image/png;base64,${"A".repeat(3_000_000)}`;
    const result = contactInputSchema.safeParse(values({ photo: oversized }));
    expect(zodFieldErrors(result.error!).photo).toBe("Photo must be 2 MB or smaller");
  });
});

describe("formDataToValues", () => {
  it("pulls every known field out, defaulting to an empty string", () => {
    const formData = new FormData();
    formData.set("first_name", "Grace");
    formData.set("email", "grace@example.com");
    formData.set("ignored", "nope");

    const extracted = formDataToValues(formData);

    expect(extracted.first_name).toBe("Grace");
    expect(extracted.last_name).toBe("");
    expect(Object.keys(extracted).sort()).toEqual(
      ([...CONTACT_FIELDS.map((field) => field.name), "photo"] satisfies (keyof ContactInput)[]).sort(),
    );
  });

  it("also reads photo, which isn't in CONTACT_FIELDS (it has its own upload control)", () => {
    const formData = new FormData();
    formData.set("photo", "data:image/webp;base64,AAAA");

    expect(formDataToValues(formData).photo).toBe("data:image/webp;base64,AAAA");
  });
});
