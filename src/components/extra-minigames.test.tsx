import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createGameState } from "@/lib/game";
import { ExtraMinigames } from "./extra-minigames";

describe("Extra mini-games", () => {
  it("announces memory progress and reports a challenge that did not start", async () => {
    const act = vi.fn().mockResolvedValue(null);
    const notify = vi.fn();

    render(<ExtraMinigames state={createGameState()} act={act} busy={false} notify={notify} />);

    const memoryStatus = screen.getByText("Prêt");
    expect(memoryStatus).toHaveAttribute("aria-live", "polite");
    fireEvent.click(screen.getAllByRole("button", { name: "Commencer" })[0]!);

    await waitFor(() =>
      expect(notify).toHaveBeenCalledWith("Le défi de mémoire n’a pas pu démarrer. Réessayez."),
    );
  });

  it("reports an unconfirmed shuriken action instead of leaving the player without feedback", async () => {
    const act = vi.fn().mockResolvedValue(null);
    const notify = vi.fn();

    render(<ExtraMinigames state={createGameState()} act={act} busy={false} notify={notify} />);

    fireEvent.click(screen.getAllByRole("button", { name: "Commencer" })[1]!);

    await waitFor(() =>
      expect(notify).toHaveBeenCalledWith("Le lancer n’a pas été confirmé. Réessayez."),
    );
    expect(screen.getByText("Le lancer n’a pas été confirmé. Réessayez.")).toHaveAttribute(
      "role",
      "status",
    );
  });
});
