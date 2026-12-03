import { Check } from "lucide-react";
import { LoadingMark } from "@/components/ui/loading-mark";
import { generationStages, type GenerationStage } from "./generation-stage";

const labels: Record<GenerationStage, string> = {
  requesting: "Solicitando a geração",
  preparing: "Preparando preferências e locais",
  generating: "Montando dias e atividades",
  saving: "Salvando programação",
  ready: "Roteiro pronto",
};

export function GenerationProgress({ stage }: { stage: GenerationStage | "creating" }) {
  const index = stage === "creating" ? -1 : generationStages.indexOf(stage);
  return (
    <section className="generation-progress" aria-label="Progresso do roteiro">
      <h2 className="section-title">Montando seu roteiro</h2>
      <p role="status" className="generation-current">
        {stage === "ready" ? <Check className="motion-confirm size-4" aria-hidden="true" /> : <LoadingMark key={stage} />}
        {stage === "creating" ? "Criando a estrutura do roteiro" : labels[stage]}
      </p>
      <ol aria-label="Etapas da geração">
        {generationStages.slice(1).map((step, i) => (
          <li key={step} aria-current={step === stage ? "step" : undefined} data-complete={i + 1 < index}>
            {i + 1 < index ? <Check className="motion-step-check size-4" aria-label="Concluído" /> : <span aria-hidden="true" />}
            {labels[step]}
          </li>
        ))}
      </ol>
    </section>
  );
}
