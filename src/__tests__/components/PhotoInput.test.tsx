import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PhotoInput from "@/components/contacts/PhotoInput";

function file(name: string, type: string, sizeBytes: number): File {
  return new File([new ArrayBuffer(sizeBytes)], name, { type });
}

/**
 * Fires a real "change" event with `file` selected, bypassing user-event's
 * `accept`-attribute filtering — needed here since these tests deliberately pick
 * files the input's `accept` would otherwise reject, to exercise our own
 * validation messages rather than the browser's native picker behavior.
 */
function selectFile(input: HTMLElement, selected: File) {
  Object.defineProperty(input, "files", { value: [selected], configurable: true });
  fireEvent.change(input);
}

describe("PhotoInput", () => {
  it("shows no photo by default", () => {
    render(<PhotoInput />);
    expect(screen.getByText(/no photo/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /remove photo/i })).not.toBeInTheDocument();
  });

  it("rejects a non-image file without touching the hidden input", async () => {
    render(<PhotoInput />);

    selectFile(screen.getByLabelText(/photo/i), file("resume.pdf", "application/pdf", 1024));

    expect(await screen.findByRole("alert")).toHaveTextContent(/JPEG, PNG, WebP, or GIF/i);
    expect(document.querySelector('input[name="photo"]')).toHaveValue("");
  });

  it("rejects an oversized image before any processing", async () => {
    render(<PhotoInput />);

    selectFile(screen.getByLabelText(/photo/i), file("huge.png", "image/png", 3 * 1024 * 1024));

    expect(await screen.findByRole("alert")).toHaveTextContent(/2 MB or smaller/i);
    expect(document.querySelector('input[name="photo"]')).toHaveValue("");
  });

  it("pre-fills the hidden input and shows Remove when given an existing photo", () => {
    render(<PhotoInput initialPhoto="data:image/webp;base64,AAAA" />);

    expect(document.querySelector('input[name="photo"]')).toHaveValue(
      "data:image/webp;base64,AAAA",
    );
    expect(screen.getByRole("button", { name: /remove photo/i })).toBeInTheDocument();
  });

  it("removing the photo clears the hidden input and the Remove control", async () => {
    render(<PhotoInput initialPhoto="data:image/webp;base64,AAAA" />);

    await userEvent.click(screen.getByRole("button", { name: /remove photo/i }));

    expect(document.querySelector('input[name="photo"]')).toHaveValue("");
    expect(screen.queryByRole("button", { name: /remove photo/i })).not.toBeInTheDocument();
    expect(screen.getByText(/no photo/i)).toBeInTheDocument();
  });

  it("shows a server-provided field error", () => {
    render(<PhotoInput error="Photo must be a valid image" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Photo must be a valid image");
  });
});
