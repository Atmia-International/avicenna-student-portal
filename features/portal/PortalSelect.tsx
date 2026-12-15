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

type PortalSelectProps = {
  id?: string;
  disabled?: boolean;
  label: string;
  icon: LucideIcon;
  value: string;
  onValueChange: (value: string) => void;
  options: { value: string; label: string }[];
};

export default function PortalSelect({
  id,
  disabled,
  label,
  icon: Icon,
  value,
  onValueChange,
  options,
}: PortalSelectProps) {
  return (
    <Select disabled={disabled} value={value} onValueChange={onValueChange}>
      <SelectTrigger id={id} className="portalSelect" aria-label={label}>
        <Icon />
        <SelectValue />
      </SelectTrigger>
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
    </Select>
  );
}
