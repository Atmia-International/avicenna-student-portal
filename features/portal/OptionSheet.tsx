import { useEffect, useRef, type PointerEvent } from "react";
import { Check, X } from "lucide-react";
import { Dialog } from "radix-ui";
import "./option-sheet.css";

type OptionSheetProps = {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (value: string) => void;
  returnFocus: () => void;
};

// The page color behind the phone's status bar, dimmed like the page while a sheet is open.
const dimmedBar = "#878e9b";

export default function OptionSheet({
  label,
  value,
  options,
  open,
  onOpenChange,
  onSelect,
  returnFocus,
}: OptionSheetProps) {
  const sheet = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; time: number; moved: boolean } | null>(null);

  useEffect(() => {
    const bar = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    if (!open || !bar) return;
    const color = bar.content;
    bar.content = dimmedBar;
    return () => {
      bar.content = color;
    };
  }, [open]);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (!start) return;
    const distance = event.clientY - start.y;
    if (!start.moved) {
      if (distance < 8) return;
      start.moved = true;
      // Capturing here also stops the release from counting as a tap on an option.
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = "";
    }
    event.currentTarget.style.setProperty(
      "--drag",
      Math.max(0, distance) + "px",
    );
  };
  const release = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    drag.current = null;
    if (!start?.moved) return;
    const element = event.currentTarget;
    delete element.dataset.dragging;
    const distance = event.clientY - start.y;
    const speed = distance / Math.max(1, event.timeStamp - start.time);
    if (
      event.type === "pointerup" &&
      (distance > element.offsetHeight / 3 || (distance > 24 && speed > 0.5))
    )
      onOpenChange(false);
    else element.style.setProperty("--drag", "0px");
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheetScrim" />
        <Dialog.Content
          ref={sheet}
          className="optionSheet"
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            // The sheet itself, so a tap does not leave a focus ring on an option.
            sheet.current?.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            returnFocus();
          }}
          onPointerDown={(event) => {
            if (event.isPrimary && event.button === 0)
              drag.current = {
                y: event.clientY,
                time: event.timeStamp,
                moved: false,
              };
          }}
          onPointerMove={move}
          onPointerUp={release}
          onPointerCancel={release}
        >
          <div className="sheetHead">
            <Dialog.Title>{label}</Dialog.Title>
            <Dialog.Close aria-label="Close">
              <X aria-hidden="true" />
            </Dialog.Close>
          </div>
          <div className="sheetOptions">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={option.value === value}
                onClick={() => {
                  if (option.value !== value) onSelect(option.value);
                  onOpenChange(false);
                }}
              >
                {option.label}
                <Check aria-hidden="true" />
              </button>
            ))}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
