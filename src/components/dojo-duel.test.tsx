import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DojoDuel } from "./dojo-duel";

describe("Dojo duel", () => {
  it("plays a turn and triggers its sound", () => {
    const onSound = vi.fn();

    render(<DojoDuel name="Kakashi" onSound={onSound} />);

    expect(screen.getByText("Kakashi")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Taijutsu" }));

    expect(onSound).toHaveBeenCalledOnce();
    expect(screen.getByText(/TOUR 2 · DOJO/)).toBeInTheDocument();
  });
  it('exposes concentration and guard break with distinct sound feedback', () => {
    const onSound = vi.fn();
    render(<DojoDuel name="Kakashi" onSound={onSound} />);
    expect(screen.getByRole('button', { name: 'Brise-garde · 1' })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Concentration' }));
    expect(screen.getByText(/prochaine attaque renforcée/)).toBeInTheDocument();
    expect(onSound).toHaveBeenCalledWith('upgrade');
  });
});
