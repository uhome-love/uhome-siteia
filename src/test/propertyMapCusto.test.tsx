import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const criarMapa = vi.fn();
vi.mock("mapbox-gl", () => {
  class Map { constructor() { criarMapa(); } addControl() {} remove() {} scrollZoom = { enable() {}, disable() {} }; }
  class Marker { setLngLat() { return this; } addTo() { return this; } }
  class NavigationControl {}
  return { default: { Map, Marker, NavigationControl, accessToken: "" } };
});

import { PropertyMap } from "@/components/PropertyMap";

describe("Mapa do imóvel (custo Mapbox)", () => {
  it("não cria mapa interativo ao abrir a página, só ao tocar", async () => {
    render(<PropertyMap neighborhood="Auxiliadora" city="Porto Alegre" lat={-30.02} lng={-51.2} />);
    await new Promise((r) => setTimeout(r, 50));
    expect(criarMapa).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Abrir mapa interativo" }));
    await waitFor(() => expect(criarMapa).toHaveBeenCalledTimes(1));
  });
});
