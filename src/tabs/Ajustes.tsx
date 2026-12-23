import { Download, Lock, Moon, Sun, Trash2, Upload } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "../components/ui/Button";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { PageHeader } from "../components/ui/PageHeader";
import { buildBackup, parseBackup } from "../lib/backup";
import { cn } from "../lib/cn";
import { dateKeyInBA } from "../lib/dates";
import { plural } from "../lib/stats";
import type { AppData, Theme } from "../lib/types";
import { beginThemeTransition } from "../lib/theme";
import { useSession } from "../store/session";
import { snapshot, useStore } from "../store/useStore";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-line py-8 first:border-t-0 first:pt-0">
      <h2 id={id} className="text-xl font-semibold text-ink">
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded-ctl border border-line bg-raised px-2 py-0.5 font-sans text-sm font-medium text-ink">{children}</kbd>;
}

const THEME_OPTIONS: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "dark", label: "Oscuro", icon: Moon },
  { value: "light", label: "Claro", icon: Sun },
];

export default function Ajustes() {
  const theme = useStore((state) => state.theme);
  const setTheme = useStore((state) => state.setTheme);
  const replaceAll = useStore((state) => state.replaceAll);
  const wipeAll = useStore((state) => state.wipeAll);
  const lock = useSession((state) => state.lock);
  const fileInput = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<AppData | null>(null);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const habitCount = useStore((state) => state.habits.length);

  function exportBackup() {
    const blob = new Blob([buildBackup(snapshot())], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `habitual-respaldo-${dateKeyInBA()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success("Respaldo descargado", { description: "Guardalo en un lugar seguro: tiene todos tus datos." });
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    setImportError(null);
    if (file.size > 5 * 1024 * 1024) {
      setImportError("El archivo es demasiado grande para ser un respaldo de Habitual.");
      return;
    }
    const result = parseBackup(await file.text());
    if (!result.ok) {
      setImportError(result.error);
      return;
    }
    setPendingImport(result.data);
  }

  return (
    <div>
      <PageHeader title="Ajustes" subtitle="Tema, respaldos y seguridad." />

      <div className="max-w-2xl">
        <Section id="appearance" title="Apariencia">
          <div role="radiogroup" aria-label="Tema" className="grid grid-cols-2 gap-1 rounded-ctl border border-line bg-bg p-1">
            {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
              <label key={value} className="relative block">
                <input
                  type="radio"
                  name="theme"
                  value={value}
                  checked={theme === value}
                  onChange={() => {
                    beginThemeTransition();
                    setTheme(value);
                  }}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "flex min-h-11 items-center justify-center gap-2 rounded-[8px] text-base font-medium text-ink-2 transition-colors duration-fast",
                    "peer-checked:bg-raised peer-checked:text-ink can-hover:text-ink",
                    "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[rgb(var(--focus))]",
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {label}
                </span>
              </label>
            ))}
          </div>
        </Section>

        <Section id="data" title="Tus datos">
          <p className="text-base text-ink-2">
            Todo se guarda en este navegador, en este dispositivo. No hay cuenta ni servidor: si borrás los datos del
            navegador o cambiás de equipo, lo único que te salva es un respaldo.
          </p>
          <ul className="mt-5 space-y-4">
            <li className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-base font-medium text-ink">Exportar respaldo</p>
                <p className="text-sm text-ink-3">
                  {plural(habitCount, "hábito", "hábitos")}, agua, racha y ánimo en un archivo .json.
                </p>
              </div>
              <Button onClick={exportBackup}>
                <Download className="size-5" aria-hidden="true" />
                Descargar
              </Button>
            </li>
            <li className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-base font-medium text-ink">Importar respaldo</p>
                <p className="text-sm text-ink-3">Reemplaza lo que tenés ahora. Te pedimos confirmación antes.</p>
              </div>
              <Button onClick={() => fileInput.current?.click()}>
                <Upload className="size-5" aria-hidden="true" />
                Elegir archivo
              </Button>
              <input
                ref={fileInput}
                type="file"
                accept="application/json,.json"
                className="sr-only"
                tabIndex={-1}
                aria-label="Archivo de respaldo .json"
                onChange={(event) => {
                  void onFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </li>
          </ul>
          {importError ? (
            <p role="alert" className="mt-4 rounded-ctl border border-danger/50 bg-danger/10 px-3 py-2 text-sm font-medium text-danger-text">
              {importError}
            </p>
          ) : null}

          <div className="mt-8 rounded-panel border border-danger/40 p-4">
            <p className="text-base font-medium text-ink">Borrar todos mis datos</p>
            <p className="mt-1 text-sm text-ink-2">
              Elimina hábitos, historial, agua, racha y ánimo de este navegador. No se puede deshacer.
            </p>
            <Button variant="danger" className="mt-4" onClick={() => setConfirmWipe(true)}>
              <Trash2 className="size-5" aria-hidden="true" />
              Borrar todo
            </Button>
          </div>
        </Section>

        <Section id="security" title="Seguridad">
          <p className="text-base text-ink-2">
            La contraseña es una traba simple para que nadie abra la app si te dejás la pantalla prendida. No es
            cifrado: los datos están en el navegador.
          </p>
          <Button className="mt-4" onClick={lock}>
            <Lock className="size-5" aria-hidden="true" />
            Bloquear ahora
          </Button>
        </Section>

        <Section id="shortcuts" title="Atajos de teclado">
          <ul className="space-y-3 text-base text-ink-2">
            <li className="flex items-center gap-3">
              <Kbd>N</Kbd> Sumar un hábito nuevo
            </li>
            <li className="flex items-center gap-3">
              <Kbd>Esc</Kbd> Cerrar la ventana abierta
            </li>
          </ul>
        </Section>
      </div>

      <ConfirmDialog
        open={pendingImport !== null}
        tone="danger"
        title="¿Reemplazar tus datos?"
        description="Vas a perder lo que tenés ahora y quedar con lo del archivo."
        confirmLabel="Reemplazar"
        onCancel={() => setPendingImport(null)}
        onConfirm={() => {
          if (pendingImport) {
            replaceAll(pendingImport);
            toast.success("Respaldo importado", { description: `${plural(pendingImport.habits.length, "hábito", "hábitos")} cargados.` });
          }
          setPendingImport(null);
        }}
      >
        {pendingImport ? (
          <p>
            Ahora tenés {plural(habitCount, "hábito", "hábitos")}; el archivo trae{" "}
            {plural(pendingImport.habits.length, "hábito", "hábitos")}.
          </p>
        ) : null}
      </ConfirmDialog>

      <ConfirmDialog
        open={confirmWipe}
        tone="danger"
        title="¿Borrar todos tus datos?"
        description="Se borran hábitos, historial, agua, racha y ánimo. No se puede deshacer."
        confirmLabel="Borrar todo"
        onCancel={() => setConfirmWipe(false)}
        onConfirm={() => {
          wipeAll();
          setConfirmWipe(false);
          toast.success("Datos borrados", { description: "Empezás de cero." });
        }}
      >
        Si querés conservar algo, cancelá y descargá un respaldo primero.
      </ConfirmDialog>
    </div>
  );
}
