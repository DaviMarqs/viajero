import { useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { useToast } from "@/components/motion/toast-context";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { apiRequest } from "@/lib/api";

export function DeleteItineraryButton({
  itineraryId,
  title,
  onDeleted,
}: {
  itineraryId: number | string;
  title: string;
  onDeleted: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const deletedRef = useRef(false);
  const notify = useToast();

  async function handleDelete() {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await apiRequest(`/api/itineraries/${itineraryId}/`, { method: "DELETE" });
      deletedRef.current = true;
      setOpen(false);
      onDeleted();
      notify({ title: "Roteiro excluído." });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível excluir o roteiro. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!saving) { setOpen(next); if (!next) setError(""); } }}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" aria-label={`Excluir roteiro: ${title}`} title="Excluir roteiro">
          <Trash2 aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent
        onCloseAutoFocus={(event) => {
          // O card some depois da exclusão: o foco vai para o título da página em vez de cair no body.
          if (!deletedRef.current) return;
          event.preventDefault();
          deletedRef.current = false;
          const heading = document.querySelector<HTMLElement>("main h1");
          if (heading) { heading.tabIndex = -1; heading.focus(); }
        }}
      >
        <DialogHeader>
          <DialogTitle>Excluir este roteiro?</DialogTitle>
          <DialogDescription>
            “{title}” será excluído com todas as atividades, avaliações e favoritos. Essa ação não pode ser desfeita.
          </DialogDescription>
        </DialogHeader>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={saving}>Cancelar</Button>
          </DialogClose>
          <Button variant="destructive" onClick={handleDelete} disabled={saving}>
            {saving ? "Excluindo…" : "Excluir roteiro"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
