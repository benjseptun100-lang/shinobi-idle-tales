import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ninjaCatalog } from "@/lib/game";
import { NinjaPortrait } from "./ninja-portrait";

describe("Ninja portraits", () => {
  it("renders original element-themed vector art for the four legendary portraits", () => {
    render(
      <>
        {ninjaCatalog.slice(8).map((ninja) => (
          <NinjaPortrait key={ninja.id} ninja={ninja} />
        ))}
      </>,
    );

    for (const ninja of ninjaCatalog.slice(8)) {
      expect(screen.getByRole("img", { name: `Portrait de ${ninja.name}` })).toHaveAttribute(
        "data-element",
        ninja.element,
      );
    }

    expect(screen.getAllByText(/篝|壌|蛟|閃/)).toHaveLength(4);
  });
});
