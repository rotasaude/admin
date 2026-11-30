import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";

vi.mock("../hooks/useQueues", () => ({ useQueues: vi.fn() }));
vi.mock("../hooks/useHealth", () => ({ useHealth: vi.fn() }));

import { useQueues } from "../hooks/useQueues";
import { useHealth } from "../hooks/useHealth";
import { Queues } from "./Queues";
import { Health } from "./Health";
import type { HealthData, QueuesData, RecurringTaskRow } from "../lib/types";

// J9 — catálogo de jobs: "código · nome" em destaque, a chave ou a classe em
// letra menor para quem depura, e a agenda em português (schedule cru no title).

afterEach(() => cleanup());

const task: RecurringTaskRow = {
  key: "care_lines_suggest", name: "Gerar as sugestões diárias das linhas de cuidado",
  schedule: "every day at 6:45am America/Sao_Paulo", scheduleLabel: "todo dia às 6h45", lastAgo: "há 3 min",
  delayedMin: 0, status: "ok", adr: null,
  code: "LC-02", label: "Gerar as sugestões diárias das linhas de cuidado", group: "Linhas de cuidado"
};

const queues: QueuesData = {
  queues: [],
  oldestPendingS: 0,
  failedExecutions: [
    { jobClass: "Ombudsman::MailJob", queue: "mailers", error: "Net::SMTPFatalError: 550", attempts: null, at: "10:00", ref: null,
      code: "OUV-03", label: "Enviar os e-mails da ouvidoria", group: "Ouvidoria" }
  ],
  recurring: [ task ]
};

const asQuery = (data: unknown) => ({ data: { data }, isLoading: false, isError: false, error: null, refetch: vi.fn() }) as never;

describe("Queues — nomes do catálogo de jobs (J9)", () => {
  it("mostra código e nome do job falhado, com a classe em letra menor", () => {
    vi.mocked(useQueues).mockReturnValue(asQuery(queues));
    render(<Queues />);

    expect(screen.getByText("OUV-03")).toBeTruthy();
    expect(screen.getByText("Enviar os e-mails da ouvidoria")).toBeTruthy();
    expect(screen.getByText("Ombudsman::MailJob")).toBeTruthy();
  });

  it("mostra código, nome e agenda em português da tarefa recorrente", () => {
    vi.mocked(useQueues).mockReturnValue(asQuery(queues));
    render(<Queues />);

    expect(screen.getByText("LC-02")).toBeTruthy();
    expect(screen.getByText("care_lines_suggest")).toBeTruthy();
    expect(screen.getByText("todo dia às 6h45").getAttribute("title")).toBe("every day at 6:45am America/Sao_Paulo");
  });

  it("sem código (api antiga ou job fora do catálogo), segue com o nome técnico", () => {
    vi.mocked(useQueues).mockReturnValue(asQuery({
      ...queues,
      failedExecutions: [ { jobClass: "GenerateReportJob", queue: "reports", error: "boom", attempts: null, at: "10:00", ref: null } ],
      recurring: [ { key: "ad_hoc", name: "ad_hoc", schedule: "every minute", lastAgo: "há 1 min", delayedMin: 0, status: "ok", adr: null } ]
    }));
    render(<Queues />);

    expect(screen.getByText("GenerateReportJob")).toBeTruthy();
    expect(screen.getByText("ad_hoc")).toBeTruthy();
    expect(screen.getByText("every minute")).toBeTruthy();
  });
});

describe("Health — nomes do catálogo de jobs (J9)", () => {
  it("mostra as tarefas recorrentes com código, nome e agenda em português", () => {
    const health: HealthData = { projections: [], recurring: [ task ], driftOverall: null };
    vi.mocked(useHealth).mockReturnValue(asQuery(health));
    render(<Health />);

    expect(screen.getByText("LC-02")).toBeTruthy();
    expect(screen.getByText("Gerar as sugestões diárias das linhas de cuidado")).toBeTruthy();
    expect(screen.getByText("care_lines_suggest")).toBeTruthy();
    expect(screen.getByText("todo dia às 6h45")).toBeTruthy();
  });
});
