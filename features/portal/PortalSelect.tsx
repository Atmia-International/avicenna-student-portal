import { useRef, useState, useSyncExternalStore } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
} from "@/components/ui/select";
import OptionSheet from "./OptionSheet";

type PortalSelectProps = {
  id?: string;
  disabled?: boolean;
  label: string;
  icon: LucideIcon;
  value: string;
  onValueChange: (value: string) => void;
  options: { value: string; label: string }[];
  // A full-width list row that shows its label, instead of a compact button.
  row?: boolean;
};

const phone = "(max-width: 790px)";
const watchPhone = (notify: () => void) => {
  const query = window.matchMedia(phone);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

// A menu next to the button on wide screens, a bottom sheet on phones.
export default function PortalSelect({
  id,
  disabled,
  label,
  icon: Icon,
  value,
  onValueChange,
  options,
  row,
}: PortalSelectProps) {
  const isPhone = useSyncExternalStore(
    watchPhone,
    () => window.matchMedia(phone).matches,
    () => false,
  );
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value)?.label;
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Select
        disabled={disabled}
        value={value}
        onValueChange={onValueChange}
        open={open && !isPhone}
        onOpenChange={setOpen}
      >
        <SelectTrigger
          ref={trigger}
          id={id}
          className={row ? "choiceRow" : "portalSelect"}
          aria-label={label}
          {...(isPhone && {
            "aria-haspopup": "dialog",
            "aria-expanded": open,
            "data-state": open ? "open" : "closed",
          })}
        >
          {row ? (
            <>
              <span className="tag">
                <Icon />
              </span>
              <span className="choiceText">
                <small>{label}</small>
                <SelectValue>{selected}</SelectValue>
              </span>
            </>
          ) : (
            <>
              <Icon />
              <SelectValue>{selected}</SelectValue>
            </>
          )}
        </SelectTrigger>
        {!isPhone && (
          <SelectContent
            position="popper"
            align="end"
            sideOffset={4}
            className="portalOptions"
          >
            <SelectGroup>
              <SelectLabel>{label}</SelectLabel>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        )}
      </Select>
      {isPhone && (
        <OptionSheet
          label={label}
          value={value}
          options={options}
          open={open}
          onOpenChange={setOpen}
          onSelect={onValueChange}
          returnFocus={() => trigger.current?.focus({ preventScroll: true })}
        />
      )}
    </>
  );
}
