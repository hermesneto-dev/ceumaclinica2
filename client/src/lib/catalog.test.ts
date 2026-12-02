import { describe, expect, it } from "vitest";
import {
  catalogCounts,
  catalogSpecialties,
  displayCatalogName,
  serviceCatalog,
} from "./catalog";

describe("catálogo da clínica", () => {
  it("mantém as onze especialidades conhecidas", () => {
    expect(catalogSpecialties).toHaveLength(11);
    expect(catalogSpecialties.map((item) => item.name)).toEqual(
      expect.arrayContaining([
        "BIOMEDICINA",
        "ESTÉTICA",
        "FISIOTERAPIA",
        "FONOAUDIOLOGIA",
        "ODONTOLOGIA",
        "PSICOLOGIA",
      ]),
    );
  });

  it("cadastra consultas, exames e procedimentos sem IDs duplicados", () => {
    const ids = serviceCatalog.map((service) => service.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(catalogCounts).toEqual({
      consulta: 11,
      exame: 41,
      procedimento: 63,
    });
    expect(serviceCatalog).toHaveLength(115);
    expect(serviceCatalog.every((service) => service.scheduleAvailable)).toBe(true);
  });

  it("mantém os itens ligados a uma especialidade e a uma categoria", () => {
    expect(
      serviceCatalog.every(
        (service) =>
          service.name.trim() &&
          service.specialtyName.trim() &&
          service.group.trim() &&
          ["consulta", "exame", "procedimento"].includes(service.category),
      ),
    ).toBe(true);
  });

  it("formata nomes transcritos em caixa alta para exibição", () => {
    expect(displayCatalogName("HEMOGLOBINA GLICADA (HSA1C)")).toBe(
      "Hemoglobina glicada (HSA1C)",
    );
    expect(displayCatalogName("CKNAC / CPK")).toBe("Cknac / CPK");
  });
});
