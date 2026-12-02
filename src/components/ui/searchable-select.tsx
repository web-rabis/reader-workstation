import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Dictionary } from "@/types/dictionary.ts";

interface SearchableSelectItem {
  id: number;
  label: string;
}

interface SearchableSelectProps {
  id?: string;
  items: Dictionary[];
  value: number;
  onValueChange: (id: number) => void;
  placeholder: string;
  // searchable=false - короткие справочники (пол, образование, соцстатус)
  // не нуждаются в поиске - searchPlaceholder/emptyText тогда не
  // используются, поле поиска не рендерится вовсе (CommandList и так
  // показывает весь список без фильтрации). См. тот же компонент в
  // reader-registration/src/components/ui/searchable-select.tsx - портировано
  // оттуда 1-в-1 (решение пользователя, 2026-12-01), включая мобильный
  // Drawer/десктопный Popover.
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  getLabel?: (item: Dictionary) => string;
}

// Combobox - на десктопе Popover с Command (список, опционально с поиском
// рядом с полем), на мобильном (ширина viewport < 768px, см. useIsMobile) -
// Drawer (выезжающая снизу шторка на весь экран), т.к. узкий Popover на
// телефоне неудобен. Используется для длинных справочников (национальность,
// специальность, институт, факультет, учёная степень) - с поиском; для
// коротких (пол, образование, соцстатус) - без поиска, только адаптивный
// мобильный выбор.
export function SearchableSelect({
  id,
  items,
  value,
  onValueChange,
  placeholder,
  searchable = true,
  searchPlaceholder,
  emptyText,
  getLabel = (item) => item.name,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();

  const options: SearchableSelectItem[] = items
    .filter((item) => item.name !== "")
    .map((item) => ({ id: item.id, label: getLabel(item) || item.name }));

  const selected = options.find((option) => option.id === value);

  const handleSelect = (optionId: number) => {
    // Снимаем фокус с поля поиска ДО закрытия - в мобильном браузере после
    // выбора форма иначе оставалась "увеличена" авто-zoom'ом, пока активен
    // фокусируемый элемент внутри закрывающейся шторки (см. тот же фикс в
    // reader-registration).
    (document.activeElement as HTMLElement | null)?.blur();
    onValueChange(optionId);
    setOpen(false);
  };

  const list = (
    <Command>
      {searchable && (
        <CommandInput placeholder={searchPlaceholder} className="h-12 text-base" />
      )}
      <CommandList>
        {searchable && <CommandEmpty>{emptyText}</CommandEmpty>}
        <CommandGroup>
          {options.map((option) => (
            <CommandItem
              key={option.id}
              value={`${option.label}-${option.id}`}
              onSelect={() => handleSelect(option.id)}
            >
              <Check
                className={cn(
                  "mr-2 h-4 w-4",
                  option.id === value ? "opacity-100" : "opacity-0"
                )}
              />
              {option.label}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );

  const trigger = (
    <Button
      id={id}
      type="button"
      variant="outline"
      role="combobox"
      aria-expanded={open}
      className="w-full justify-between font-normal"
    >
      <span className={cn("truncate", !selected && "text-muted-foreground")}>
        {selected ? selected.label : placeholder}
      </span>
      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
    </Button>
  );

  if (isMobile) {
    return (
      // shouldScaleBackground=false - без масштабирования фона (см.
      // reader-registration: вместе с авто-zoom на фокусе поля поиска давало
      // визуально "увеличенную"/сбитую по прокрутке форму после закрытия).
      <Drawer open={open} onOpenChange={setOpen} shouldScaleBackground={false}>
        <DrawerTrigger asChild>{trigger}</DrawerTrigger>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader className="text-left">
            <DrawerTitle>{placeholder}</DrawerTitle>
          </DrawerHeader>
          <div className="px-2 pb-4 overflow-hidden">{list}</div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        className="p-0 w-[var(--radix-popper-anchor-width)]"
        align="start"
      >
        {list}
      </PopoverContent>
    </Popover>
  );
}
