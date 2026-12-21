import { describe, expect, it } from "vitest";
import { choiceItems } from "./Choice";

describe("choiceItems", () => {
  it("reads options and groups the way a select does", () => {
    const items = choiceItems(
      <>
        <option value="">All</option>
        <optgroup label="Fruit">
          {["apple", "grape"].map((k) => <option key={k} value={k} data-icon="🍎" data-note="1 day" data-mark={k === "grape"}>{k} {1}</option>)}
        </optgroup>
        <option disabled>plain</option>
      </>,
    );
    expect(items.map((x) => x.value)).toEqual(["", "apple", "grape", "plain"]);
    expect(items[1]).toMatchObject({ label: "apple 1", icon: "🍎", note: "1 day", group: "Fruit", mark: false });
    expect(items[2].mark).toBe(true);
    expect(items[3].disabled).toBe(true);
  });
});
