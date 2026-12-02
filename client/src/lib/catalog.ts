export type ServiceCategory = "consulta" | "exame" | "procedimento";

export type CatalogSpecialty = {
  id: string;
  name: string;
  source: "site" | "imagem";
};

export type CatalogService = {
  id: string;
  name: string;
  category: ServiceCategory;
  specialtyId: string;
  specialtyName: string;
  group: string;
  notes?: string;
  pricing?: string;
  source: "site" | "imagem";
  scheduleAvailable: boolean;
};

const catalogAcronyms: Record<string, string> = {
  cpk: "CPK",
  hsa1c: "HSA1C",
  sus: "SUS",
  vdrl: "VDRL",
};

/** Converte nomes transcritos em caixa alta para leitura natural no frontend. */
export function displayCatalogName(name: string): string {
  const sentenceCase = name.toLocaleLowerCase("pt-BR").replace(
    /^([\p{L}])/u,
    (letter) => letter.toLocaleUpperCase("pt-BR"),
  );
  return sentenceCase.replace(/\b(cpk|hsa1c|sus|vdrl)\b/gi, (acronym) =>
    catalogAcronyms[acronym.toLowerCase()] ?? acronym.toUpperCase(),
  );
}

export const catalogSpecialties: CatalogSpecialty[] = [
  { id: "clinica-medica", name: "Clínica médica", source: "site" },
  { id: "cardiologia", name: "Cardiologia", source: "site" },
  { id: "ginecologia", name: "Ginecologia", source: "site" },
  { id: "pediatria", name: "Pediatria", source: "site" },
  { id: "dermatologia", name: "Dermatologia", source: "site" },
  { id: "biomedicina", name: "BIOMEDICINA", source: "imagem" },
  { id: "estetica", name: "ESTÉTICA", source: "imagem" },
  { id: "fisioterapia", name: "FISIOTERAPIA", source: "imagem" },
  { id: "fonoaudiologia", name: "FONOAUDIOLOGIA", source: "imagem" },
  { id: "odontologia", name: "ODONTOLOGIA", source: "imagem" },
  { id: "psicologia", name: "PSICOLOGIA", source: "imagem" },
];

const siteConsultations: CatalogService[] = [
  {
    id: "consulta-clinica-medica",
    name: "Clínica médica",
    category: "consulta",
    specialtyId: "clinica-medica",
    specialtyName: "Clínica médica",
    group: "Consultas",
    source: "site",
    scheduleAvailable: true,
  },
  {
    id: "consulta-cardiologia",
    name: "Cardiologia",
    category: "consulta",
    specialtyId: "cardiologia",
    specialtyName: "Cardiologia",
    group: "Consultas",
    source: "site",
    scheduleAvailable: true,
  },
  {
    id: "consulta-ginecologia",
    name: "Ginecologia",
    category: "consulta",
    specialtyId: "ginecologia",
    specialtyName: "Ginecologia",
    group: "Consultas",
    source: "site",
    scheduleAvailable: true,
  },
  {
    id: "consulta-pediatria",
    name: "Pediatria",
    category: "consulta",
    specialtyId: "pediatria",
    specialtyName: "Pediatria",
    group: "Consultas",
    source: "site",
    scheduleAvailable: true,
  },
  {
    id: "consulta-dermatologia",
    name: "Dermatologia",
    category: "consulta",
    specialtyId: "dermatologia",
    specialtyName: "Dermatologia",
    group: "Consultas",
    source: "site",
    scheduleAvailable: true,
  },
];

const imageSpecialtyConsultations: CatalogService[] = catalogSpecialties
  .filter((specialty) => specialty.source === "imagem")
  .map((specialty) => ({
    id: `consulta-${specialty.id}`,
    name: `CONSULTA EM ${specialty.name}`,
    category: "consulta",
    specialtyId: specialty.id,
    specialtyName: specialty.name,
    group: "Especialidades informadas pela clínica",
    source: "imagem",
    scheduleAvailable: true,
  }));

const imageServices: CatalogService[] = [
  {
    id: "exames-audiologicos",
    name: "EXAMES AUDIOLÓGICOS",
    category: "exame",
    specialtyId: "fonoaudiologia",
    specialtyName: "FONOAUDIOLOGIA",
    group: "Exames",
    source: "imagem",
    scheduleAvailable: false,
  },
  {
    id: "exames-laboratoriais",
    name: "EXAMES LABORATORIAIS",
    category: "exame",
    specialtyId: "biomedicina",
    specialtyName: "BIOMEDICINA",
    group: "Exames",
    source: "imagem",
    scheduleAvailable: false,
  },
  ...[
    ["ACIDO URICO", "R$ 8,00"],
    ["AMILASE", "R$ 8,00"],
    ["ANTIESTREPTOLISINA “O” / ASLO", "R$ 10,00"],
    ["BILIRRUBINA/ BILIRRUBINA TOTAL E FRAÇÕES", "R$ 8,00"],
    ["CALCIO/ CALCIO TOTAL", "R$ 10,00"],
    ["CLORETO", "R$ 10,00"],
    ["COAGULOGRAMA COMPLETO", "R$ 15,00"],
    ["COLESTEROL – HDL/ LDL/", "R$ 10,00"],
    ["COLESTEROL – TOTAL", "R$ 10,00"],
    ["CKNAC / CPK", "R$ 10,00"],
    ["CREATININA", "R$ 8,00"],
    ["FATOR REUMATOIDE / LATEX", "R$ 10,00"],
    ["FERRO SERICO", "R$ 10,00"],
    ["FOSFORO", "R$ 8,00"],
    ["FOSFATASE ALCALINA (ALP)", "R$ 10,00"],
    ["GLICEMIA EM JEJUM", "R$ 8,00", "JEJUM DE 8 HORAS"],
    ["GLICEMIA POS - PRANDIAL", "R$ 8,00", "ALMOÇAR E 2H DEPOIS VOLTAR PRA 2ª COLETA"],
    ["GLUTAMIL TRANSFERASE (GAMA GT)", "R$ 8,00"],
    ["GONADOTROFINA CORIONICA (B-HCG)", "R$ 15,00"],
    ["GRUPO SANGUÍNEO/TIPAGEM SANGUINEA", "R$ 30,00"],
    ["HEMOGRAMA COMPLETO", "R$ 10,00"],
    ["HEMOGLOBINA GLICADA (HSA1C)", "R$ 40,00"],
    ["HEMOSSEDIMENTAÇÃO (VHS)", "R$ 5,00"],
    ["LIPASE", "R$ 10,00"],
    ["LIPIDOGRAMA COMPLETO", "R$ 20,00"],
    ["MAGNÉSIO", "R$ 8,00"],
    ["PARASITOLOGICO DE FEZES (EPF)", "R$ 5,00", "PAGAMENTO MEDIANTE O MATERIAL EM MÃOS"],
    ["PESQUISA DE SANGUE OCULTO NAS FEZES", "R$ 10,00"],
    ["POTÁSSIO SÉRICO", "R$ 10,00"],
    ["PROTEINA C REATIVA (PCR)", "R$ 10,00"],
    ["SÓDIO SÉRICO", "R$ 10,00"],
    ["SUMARIO DE URINA (EAS) / URINA TIPO 1", "R$ 5,00", "PAGAMENTO MEDIANTE O MATERIAL EM MÃOS"],
    ["TRANSAMINASE OXALACETICA / TGO / AST", "R$ 10,00"],
    ["TRANSAMINASE PIRUVICA / TGP / ALT", "R$ 10,00"],
    ["TRIGLICERIDEOS", "R$ 10,00"],
    ["TAP / TEMPO DE PROTROMBINA", "R$ 10,00", "JEJUM DE 12 HORAS"],
    ["TTPA / TEMPO DE TROMBOPLASTINA PARCIAL ATIVADA", "R$ 8,00"],
    ["UREIA", "R$ 8,00"],
    ["V.D.R.L / SOROLOGIA PARA LUES", "R$ 10,00"],
  ].map(([name, pricing, notes], index) => ({
    id: `exame-laboratorial-${index + 1}`,
    name: name as string,
    category: "exame" as const,
    specialtyId: "biomedicina",
    specialtyName: "BIOMEDICINA",
    group: "LABORCEUMA – EXAMES LABORATORIAIS",
    pricing,
    notes,
    source: "imagem" as const,
    scheduleAvailable: false,
  })),
  ...[
    ["CIRURGIA (EXTRAÇÕES SIMPLES E SISOS)", "R$ 15,00 · retorno R$ 30,00"],
    ["CLINICA ODONTOLOGICA I (AVALIAÇÃO)", "R$ 10,00 · retorno R$ 10,00"],
    ["CLINICA ODONTOLOGICA II (RESTAURAÇÃO E LIMPEZA)", "R$ 15,00 · retorno R$ 25,00"],
    ["ENDODONTIA (TRATAMENTO DE CANAL)", "R$ 15,00 · retorno R$ 25,00"],
    ["CLINICA ODONTOLOGICA III (RESTAURAÇÃO, EXTRAÇÃO E LIMPEZA)", "R$ 15,00 · retorno R$ 25,00"],
    ["ODONTOGERIATRIA (PCT 60 +) (RESTAURAÇÃO, LIMPEZA, EXTRAÇÃO, CANAL, PROTESE)", "R$ 15,00 · retorno R$ 20,00"],
    ["SUPERVISIONADOS (TODOS OS TIPOS DE TRATAMENTOS)", "R$ 15,00 · retorno R$ 25,00"],
    ["PACIENTE ESPECIAL (TODOS OS TIPOS DE TRATAMENTOS)", "R$ 15,00 · retorno R$ 15,00"],
    ["PROTESE FIXA (BLOCO E COROA) PROTESE TOTAL E REMOVIVEL", "R$ 15,00"],
    ["URGÊNCIA ODONTOLÓGICA (TRATAMENTO PACIENTES COM DOR)", "R$ 15,00 · retorno R$ 20,00"],
    ["FRÊNULO LINGUAL ((CIRURGIA DA LINGUAL))", "R$ 25,00 · retorno R$ 25,00"],
  ].map(([name, pricing], index) => ({
    id: `procedimento-odontologia-${index + 1}`,
    name: name as string,
    category: "procedimento" as const,
    specialtyId: "odontologia",
    specialtyName: "ODONTOLOGIA",
    group: "PROCEDIMENTOS REALIZADOS NA CLÍNICA DE ODONTOLOGIA",
    pricing,
    notes: "Todos os procedimentos devem ser agendados previamente na recepção das clínicas.",
    source: "imagem" as const,
    scheduleAvailable: false,
  })),
  ...[
    ["AVALIAÇÃO", "TRATAMENTO FACIAL", "R$ 10,00"],
    ["SKINBOOSTER", "TRATAMENTO FACIAL", "R$ 55,00"],
    ["RADIOFREQUÊNCIA FACIAL", "TRATAMENTO FACIAL", "R$ 50,00"],
    ["LIPO ENZIMÁTICA DE PAPADA", "TRATAMENTO FACIAL", "R$ 55,00"],
    ["INJETÁVEL PARA REJUVENESCIMENTO FACIAL (FLACIDEZ)", "TRATAMENTO FACIAL", "R$ 40,00"],
    ["INJETÁVEL PARA MELASMA (MANCHAS HIPERCROMICAS)", "TRATAMENTO FACIAL", "R$ 40,00"],
    ["TOXINA BOTULÍNICA – BOTOX - TERÇO SUPERIOR (TESTA), “PÉS DE GALINHA” E “RUGA DO BRAVO”", "TRATAMENTO FACIAL", undefined],
    ["AVALIAÇÃO", "TRATAMENTO CORPORAL", "R$ 10,00"],
    ["INJETÁVEL PARA GORDURA LOCALIZADA", "TRATAMENTO CORPORAL", "R$ 55,00"],
    ["INJETÁVEL RETIRADA DE MICROVASOS (PEIM)", "TRATAMENTO CORPORAL", "R$ 40,00"],
    ["INJETÁVEL PARA REJUVENESCIMENTO CORPORAL (FLACIDEZ)", "TRATAMENTO CORPORAL", "R$ 50,00"],
    ["CORRENTE AUSSIE", "TRATAMENTO CORPORAL", "R$ 40,00"],
    ["HIDROLIPO", "TRATAMENTO CORPORAL", "R$ 40,00"],
    ["ULTRACAVITAÇÃO(ULTRASSOM)", "TRATAMENTO CORPORAL", "R$ 70,00"],
    ["RADIOFREQUÊNCIA CORPORAL", "TRATAMENTO CORPORAL", "R$ 60,00"],
    ["ESTRIAS VERMELHAS E BRANCAS", "TRATAMENTO CORPORAL", "R$ 60,00"],
    ["INJETAVEL PARA GORDURA GERAL (INTRAMUSCULAR)", "TRATAMENTO CORPORAL", "R$ 60,00"],
    ["AVALIAÇÃO", "TRATAMENTO CAPILAR", "R$ 10,00"],
    ["ESTIMULAÇÃO DO CRESCIMENTO CAPILAR PARA BARBA - MASCULINO", "TRATAMENTO CAPILAR", "R$ 40,00"],
    ["INJETÁVEL PARA ALOPECIA - CALVICE MASCULINA E FEMININA", "TRATAMENTO CAPILAR", "R$ 40,00"],
    ["FORTALECIMENTO CAPILAR", "TRATAMENTO CAPILAR", "R$ 40,00"],
    ["LASERTERAPIA", "OUTROS TRATAMENTOS", "R$ 20,00"],
    ["LEDTERAPIA", "OUTROS TRATAMENTOS", "R$ 20,00"],
  ].map(([name, group, pricing], index) => ({
    id: `procedimento-biomedicina-estetica-${index + 1}`,
    name: name as string,
    category: "procedimento" as const,
    specialtyId: "biomedicina",
    specialtyName: "BIOMEDICINA",
    group: `BIOMEDICINA ESTÉTICA · ${group}`,
    pricing,
    source: "imagem" as const,
    scheduleAvailable: false,
  })),
  ...[
    ["LIMPEZA DE PELE", "TRATAMENTO FACIAL", "PROCEDIMENTO R$ 30,00 · RADIOFREQUÊNCIA R$ 50,00"],
    ["REJUVENESCIMENTO", "TRATAMENTO FACIAL"],
    ["MICROAGULHAMENTO", "TRATAMENTO FACIAL"],
    ["PEELING QUÍMICO", "TRATAMENTO FACIAL"],
    ["PEELING DE DIAMANTE", "TRATAMENTO FACIAL"],
    ["CLAREAMENTO", "TRATAMENTO FACIAL"],
    ["NUTRIÇÃO FACIAL", "TRATAMENTO FACIAL"],
    ["TRATAMENTO PARA ACNE", "TRATAMENTO FACIAL"],
    ["LASERTERAPIA PARA TRATAMENTO PÓS OPERATÓRIO", "TRATAMENTO FACIAL"],
    ["RADIOFREQUÊNCIA", "TRATAMENTO FACIAL"],
    ["PÓS OPERATÓRIO DE BICHECTOMIA", "TRATAMENTO FACIAL"],
    ["MASSAGEM MODELADORA", "TRATAMENTO CORPORAL", "AVAL. R$ 10,00 · PROCED. R$ 30,00 · RADIO. R$ 50,00"],
    ["MASSOTERAPIA (SHIATSU)", "TRATAMENTO CORPORAL"],
    ["REDUÇÃO DE MEDIDAS", "TRATAMENTO CORPORAL"],
    ["TRATAMENTO PARA ESTRIAS E CELULITE", "TRATAMENTO CORPORAL"],
    ["TRATAMENTO PARA FLACIDEZ (DE PELE E MUSCULAR)", "TRATAMENTO CORPORAL"],
    ["DRENAGEM LINFÁTICA", "TRATAMENTO CORPORAL"],
    ["DETOX CORPORAL", "TRATAMENTO CORPORAL"],
    ["ULTRASSOM", "TRATAMENTO CORPORAL"],
    ["MICROCORRENTE PÓS OPERATÓRIO", "TRATAMENTO CORPORAL"],
    ["RADIOFREQUÊNCIA", "TRATAMENTO CORPORAL"],
    ["TRATAMENTO PARA CASPA E DERMATITE SEBORREICA", "TRATAMENTO CAPILAR", "AVALIAÇÃO R$ 10,00 · PROCEDIMENTO R$ 20,00"],
    ["TRATAMENTO DE QUEDA P/ PACIENTES PÓS QUIMIOTERÁPICO, LUPUS E PSORÍASE", "TRATAMENTO CAPILAR"],
    ["ESTIMULAÇÃO DO CRESCIMENTO CAPILAR", "TRATAMENTO CAPILAR"],
    ["DETOX CAPILAR", "TRATAMENTO CAPILAR"],
    ["CALVICE FEMININA", "TRATAMENTO CAPILAR"],
    ["REVITALIZAÇÃO CAPILAR", "TRATAMENTO CAPILAR"],
    ["FRAGILIDADE CAPILAR / CORTE E SOBRANCELHA", "TRATAMENTO CAPILAR", "APENAS LIMPEZA DA SOBRANCELHA"],
    ["LASERTERAPIA (FOTOBIOESTIMULAÇÃO CAPILAR)", "TRATAMENTO CAPILAR"],
  ].map(([name, group, notes], index) => ({
    id: `procedimento-estetica-graduacao-${index + 1}`,
    name: name as string,
    category: "procedimento" as const,
    specialtyId: "estetica",
    specialtyName: "ESTÉTICA",
    group: `TRATAMENTOS ESTÉTICOS (GRADUAÇÃO) · ${group}`,
    notes,
    source: "imagem" as const,
    scheduleAvailable: false,
  })),
];

export const serviceCatalog: CatalogService[] = [
  ...siteConsultations,
  ...imageSpecialtyConsultations,
  ...imageServices,
].map((service) => ({
  ...service,
  scheduleAvailable: true,
}));

export const catalogCounts = serviceCatalog.reduce(
  (counts, service) => {
    counts[service.category] += 1;
    return counts;
  },
  { consulta: 0, exame: 0, procedimento: 0 } as Record<
    ServiceCategory,
    number
  >,
);

export function serviceById(id?: string): CatalogService | undefined {
  return serviceCatalog.find((service) => service.id === id);
}

export function servicesForSpecialty(specialtyId: string): CatalogService[] {
  return serviceCatalog.filter((service) => service.specialtyId === specialtyId);
}
