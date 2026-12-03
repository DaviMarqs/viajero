import { GenerationProgress } from "@/features/itineraries/generation-progress";
import type { GenerationStage } from "@/features/itineraries/generation-stage";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, MapPin, Sparkles, Check } from "lucide-react";
import { localizedDestination } from "@/lib/destination-language";
import { apiRequest } from "@/lib/api";
import { generateItinerary } from "@/features/itineraries/generation-service";
import { DestinationImage } from "@/features/destinations/destination-card";
import { destinationCardData } from "@/features/destinations/destination-adapter";
import { useDestinations } from "@/hooks/useDestinations";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Feedback } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TripPreferenceUpsertInput } from "@/lib/profiles";
import type { Destination } from "@/types/travel";
import { useAuth } from "@/contexts/authContext";
import { TripReview } from "@/features/itineraries/trip-review";
import { clearPlanningDraft, readPlanningDraft, savePlanningDraft } from "@/lib/planning-draft";

function readDestinations(value: unknown): Destination[] {
  if (Array.isArray(value)) return value.flatMap(readDestinations);
  if (!value || typeof value !== "object") return [];
  if ("id" in value && "name" in value && typeof value.name === "string")
    return [value as Destination];
  if ("data" in value) return readDestinations(value.data);
  if ("results" in value) return readDestinations(value.results);
  if ("items" in value) return readDestinations(value.items);
  return [];
}
export default function RoteiroCriacaoPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const passed = location.state as {
    destination?: Destination;
    preferencesId?: number;
    tripPreferences?: TripPreferenceUpsertInput;
  } | null;
  const wantsSuggestion = new URLSearchParams(location.search).get("auto") === "destino";
  const [restored] = useState(() => readPlanningDraft(user?.id));
  const initialDestination = passed?.destination ?? (wantsSuggestion ? undefined : restored?.destination);
  const [tripPreferences, setTripPreferences] = useState(passed?.tripPreferences ?? (!wantsSuggestion && String(initialDestination?.id) === String(restored?.destination?.id) ? restored?.tripPreferences : undefined));
  const [reviewing, setReviewing] = useState(!!initialDestination && !!tripPreferences);
  const [mode, setMode] = useState<"suggest" | "search" | null>(
    wantsSuggestion ? "suggest" : initialDestination ? "search" : null,
  );
  const [query, setQuery] = useState(initialDestination?.name ?? "");
  const [results, setResults] = useState<Destination[] | null>(
    initialDestination ? [initialDestination] : null,
  );
  const [selected, setSelected] = useState<Destination | null>(
    initialDestination ?? null,
  );
  const [busy, setBusy] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<GenerationStage | "creating">("creating");
  const [draftError, setDraftError] = useState("");
  const [createdId, setCreatedId] = useState<number | string | undefined>();
  const controller = useRef<AbortController | null>(null);
  const locked = useRef(false);
  const destinations = useDestinations();
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    if (!selected || createdId) return;
    const persist = () => { if (!savePlanningDraft(user?.id, { destination: selected, tripPreferences })) setDraftError("Não foi possível guardar o rascunho neste navegador."); };
    const timer = window.setTimeout(persist, 200);
    window.addEventListener("pagehide", persist);
    return () => { window.clearTimeout(timer); window.removeEventListener("pagehide", persist); };
  }, [selected, tripPreferences, createdId, user?.id]);
  async function search(event?: FormEvent, requestedMode = mode) {
    event?.preventDefault();
    if (locked.current) return;
    if (requestedMode === "search" && !query.trim()) {
      setError("Digite o nome de uma cidade ou destino.");
      return;
    }
    locked.current = true;
    setBusy(true);
    setError(null);
    setSelected(null);
    setReviewing(false);
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    try {
      const response =
        requestedMode === "suggest"
          ? await apiRequest("/api/destinations/suggest/", {
              method: "POST",
              signal: request.signal,
            })
          : await apiRequest(
              "/api/destinations/search/",
              { signal: request.signal },
              { q: query.trim() },
            );
      const found = readDestinations(response).map(localizedDestination);
      setResults(found);
      if (requestedMode === "suggest") setSelected(found[0] ?? null);
    } catch (err) {
      if (!request.signal.aborted)
        setError(
          err instanceof Error
            ? err.message
            : "Não foi possível buscar destinos.",
        );
    } finally {
      locked.current = false;
      if (!request.signal.aborted) setBusy(false);
    }
  }
  async function generate() {
    if (!selected || locked.current || createdId) return;
    if (!tripPreferences) {
      navigate("/onboard/preferências", { state: { destination: selected } });
      return;
    }
    if (!reviewing) { setReviewing(true); return; }
    locked.current = true;
    setProgress("creating");
    setGenerating(true);
    setError(null);
    const request = new AbortController();
    controller.current = request;
    try {
      const itinerary = await generateItinerary(
        selected,
        tripPreferences,
        request.signal,
        (next) => {
          setProgress(next.stage);
          if (next.itineraryId) { setCreatedId(next.itineraryId); clearPlanningDraft(user?.id); }
        },
      );
      navigate("/roteiros/" + itinerary.id);
    } catch (err) {
      if (!request.signal.aborted)
        setError(
          err instanceof Error
            ? err.message
            : "Não foi possível gerar o roteiro.",
        );
    } finally {
      locked.current = false;
      if (!request.signal.aborted) setGenerating(false);
    }
  }
  const options = results ?? destinations.destinations.slice(0, 3);
  return (
    <section className="page-content">
      <Breadcrumbs current="Criar roteiro" parent={{ label: "Roteiros", to: "/roteiros" }} />
      <section className="creation-panel space-y-6">
        <ol className="planning-progress" aria-label="Etapas do planejamento"><li aria-current={!reviewing ? "step" : undefined}>Destino e preferências</li><li aria-current={reviewing && !generating ? "step" : undefined}>Revisão</li><li aria-current={generating ? "step" : undefined}>Geração</li></ol>
        <header className="max-w-2xl space-y-2 text-left">
          <h1 className="page-title">
            {reviewing && !generating ? "Confira antes de partir" : !mode
              ? "Como você quer começar a próxima viagem?"
              : mode === "search"
                ? "Para onde você vai?"
                : "Vamos descobrir seu próximo destino"}
          </h1>
          <p className="text-muted-foreground">
            {!mode
              ? "Escolha como começar. Você poderá revisar o destino antes de gerar seu roteiro."
              : "Selecione um destino e confirme para montar seu roteiro."}
          </p>
        </header>
        {restored?.destination && !passed?.destination && !createdId && selected && !wantsSuggestion && <div className="flex flex-wrap items-center justify-between gap-3"><p role="status" className="text-sm text-strong">Seu planejamento foi retomado neste navegador.</p><Button variant="ghost" size="sm" onClick={() => { clearPlanningDraft(user?.id); setTripPreferences(undefined); setReviewing(false); setSelected(null); setResults(null); setMode(null); setQuery(""); }}>Descartar rascunho</Button></div>}
        {draftError && <p role="status" className="text-sm text-destructive">{draftError}</p>}
        {!mode ? (
          <div className="grid gap-4 md:grid-cols-2 md:gap-6">
            {[
              {
                key: "suggest" as const,
                title: "Gostaria de uma sugestão",
                description:
                  "Receba uma recomendação com base no seu DNA de viajante.",
                icon: Sparkles,
                action: "Descobrir meu destino",
              },
              {
                key: "search" as const,
                title: "Já sei para onde ir",
                description:
                  "Pesquise um destino para planejar sua próxima viagem.",
                icon: MapPin,
                action: "Buscar um destino",
              },
            ].map(({ key, title, description, icon: Icon, action }) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setMode(key);
                  setResults(null);
                  setSelected(null);
                  if (key === "suggest") void search(undefined, key);
                }}
                className="choice-button group flex min-w-0 cursor-pointer flex-col items-start gap-6 rounded-card border border-border bg-surface p-6 text-left hover:border-accent focus-visible:border-accent"
              >
                <span className="inline-flex rounded-control bg-muted p-3 text-accent">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <span className="space-y-2">
                  <span className="block text-2xl font-semibold text-ink">{title}</span>
                  <span className="block text-muted-foreground">{description}</span>
                </span>
                <span className="mt-auto flex w-full items-center justify-between gap-3 border-t border-border pt-4 text-sm font-medium text-accent">
                  {action}
                  <ArrowRight className="size-5 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              Cada roteiro precisa dos parâmetros desta viagem.{" "}
              <Link
                className="font-medium text-ink underline"
                to="/onboard/preferências"
                state={{ destination: selected ?? undefined }}
              >
                Ajustar preferências
              </Link>
            </p>
            {!generating && !createdId && (
              <Button
                variant="ghost"
                onClick={() => {
                  setMode(null);
                  setError(null);
                }}
                disabled={busy}
              >
                ← Alterar forma de começar
              </Button>
            )}
            {!createdId && !generating && !reviewing && (
              <form onSubmit={search} className="space-y-3">
                <label
                  htmlFor="destination-search"
                  className={
                    mode === "suggest" ? "sr-only" : "block text-sm font-medium"
                  }
                >
                  Nome do destino
                </label>
                {mode === "search" && (
                  <Input
                    id="destination-search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ex.: Lisboa, Porto, Salvador"
                    aria-invalid={!!error && !query.trim()}
                    aria-describedby={error ? "creation-error" : undefined}
                    disabled={busy}
                  />
                )}
                <Button type="submit" variant={selected ? "outline" : "default"} loading={busy}>
                  {mode === "suggest"
                      ? "Sugerir um destino"
                      : "Buscar destino"}
                </Button>
              </form>
            )}
            {busy && (
              <Feedback
                kind="loading"
                title="Buscando seu próximo destino…"
                description="A descoberta pode levar alguns segundos."
              />
            )}
            {error && (
              <div id="creation-error">
                <Feedback
                  kind="error"
                  title="Não foi possível concluir"
                  description={error}
                >
                  {createdId && (
                    <Button asChild>
                      <Link to={"/roteiros/" + createdId}>
                        Abrir roteiro criado
                      </Link>
                    </Button>
                  )}
                </Feedback>
              </div>
            )}
            {generating && (
              <GenerationProgress stage={progress} />
            )}
            {!generating && !createdId && !busy && !reviewing && (
              <div className="space-y-4">
                {results === null && (
                  <h2 className="section-title">Destinos disponíveis</h2>
                )}
                {results === null && destinations.error ? (
                  <Feedback
                    kind="error"
                    title="Destinos indisponíveis"
                    description={destinations.error}
                    onRetry={destinations.refetch}
                  />
                ) : results === null && destinations.loading ? (
                  <Feedback kind="loading" title="Carregando destinos…" />
                ) : options.length === 0 ? (
                  <Feedback
                    title="Nenhum destino encontrado"
                    description="Pesquise outro nome ou peça uma sugestão."
                  />
                ) : (
                  options.map((destination) => {
                    const card = destinationCardData(destination);
                    const active = selected?.id === destination.id;
                    return (
                      <button
                        key={destination.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelected(destination)}
                        className={
                          "destination-result flex w-full flex-col gap-6 rounded-card border p-4 text-left transition-colors sm:flex-row sm:items-center " +
                          (active
                            ? "border-ring bg-secondary/20"
                            : "border-border hover:bg-muted")
                        }
                      >
                        <DestinationImage
                          src={card.image}
                          name={destination.name}
                          className="result-image h-40 w-full shrink-0 rounded-card sm:w-56"
                        />
                        <div className="min-w-0 flex-1 space-y-3">
                          <h3 className="text-xl">{destination.name}</h3>
                          <p className="text-sm text-strong">
                            {destination.country}
                          </p>
                          <p className="line-clamp-2 text-sm text-muted-foreground">
                            {destination.summary}
                          </p>
                        </div>
                        <span className="badge">
                          {active && (
                            <Check className="size-4" aria-hidden="true" />
                          )}
                          {active ? "Selecionado" : "Selecionar"}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
            {reviewing && selected && tripPreferences && !createdId && !generating && <TripReview destination={selected} preferences={tripPreferences} onChangeDestination={() => { setReviewing(false); setMode("search"); }} onEdit={stepKey => navigate("/onboard/preferências", { state: { destination: selected, stepKey } })} />}
            {selected && !createdId && !generating && !busy && (
              <div className="planning-summary flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Destino selecionado
                  </p>
                  <p className="font-display text-xl font-medium">
                    {selected.name}
                  </p>
                </div>
                <Button onClick={generate}>
                  {tripPreferences ? reviewing ? "Confirmar e gerar roteiro" : "Revisar minha viagem" : "Configurar esta viagem"}
                </Button>
              </div>
            )}
            {createdId && (
              <p className="text-sm text-muted-foreground">
                Sair desta tela interrompe apenas o acompanhamento.{" "}
                <Link className="text-ink underline" to="/roteiros">
                  Ver meus roteiros
                </Link>
              </p>
            )}
          </>
        )}
      </section>
    </section>
  );
}
