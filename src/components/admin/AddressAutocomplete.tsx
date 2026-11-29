"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ADDRESS_QUERY_MIN, type AddressSuggestion } from "@/lib/address-suggest";

type Props = {
  id?: string;
  name?: string;
  className?: string;
  value?: string;
  defaultValue?: string;
  required?: boolean;
  autoComplete?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  onChange?: (value: string) => void;
  onSelect?: (suggestion: AddressSuggestion) => void;
};

export function AddressAutocomplete({
  id,
  name,
  className,
  value,
  defaultValue,
  required,
  autoComplete = "off",
  onChange,
  onSelect,
  ...aria
}: Props) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [internal, setInternal] = useState(defaultValue ?? "");
  const current = value ?? internal;
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState<"dealmachine" | "photon" | null>(null);
  const [active, setActive] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const query = current.trim();
    if (query.length < ADDRESS_QUERY_MIN) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    const timer = window.setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const response = await fetch(`/api/admin/address?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        if (!response.ok) return;
        const body = (await response.json()) as { suggestions?: AddressSuggestion[]; source?: "dealmachine" | "photon" };
        if (controller.signal.aborted) return;
        setSuggestions(body.suggestions ?? []);
        setSource(body.source ?? null);
        setActive(0);
        setOpen((body.suggestions ?? []).length > 0);
      } catch (error) {
        if ((error as { name?: string }).name !== "AbortError") setSuggestions([]);
      }
    }, 300);
    return () => {
      window.clearTimeout(timer);
    };
  }, [current]);

  function setValue(next: string) {
    if (value == null) setInternal(next);
    onChange?.(next);
  }

  function choose(suggestion: AddressSuggestion) {
    setValue(suggestion.label);
    setSuggestions([]);
    setOpen(false);
    onSelect?.(suggestion);
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        id={id}
        name={name}
        className={className}
        value={value == null ? current : value}
        required={required}
        autoComplete={autoComplete}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        {...aria}
        onChange={(event) => {
          setValue(event.target.value);
          setOpen(true);
        }}
        onFocus={() => suggestions.length && setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        onKeyDown={(event) => {
          if (!open || suggestions.length === 0) return;
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive((index) => (index + 1) % suggestions.length);
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive((index) => (index - 1 + suggestions.length) % suggestions.length);
          } else if (event.key === "Enter") {
            event.preventDefault();
            choose(suggestions[active] ?? suggestions[0]);
          } else if (event.key === "Escape") {
            setOpen(false);
          }
        }}
      />
      {open && suggestions.length > 0 ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-2xl border border-sand bg-paper py-1 shadow-sm"
        >
          {suggestions.map((suggestion, index) => (
            <li
              key={`${suggestion.label}-${suggestion.propertyId ?? index}`}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              className={`cursor-pointer px-3 py-2 text-sm ${index === active ? "bg-sand" : ""}`}
              onMouseDown={(event) => {
                event.preventDefault();
                choose(suggestion);
              }}
            >
              {suggestion.label}
            </li>
          ))}
        </ul>
      ) : null}
      {source === "photon" ? (
        <p className="mt-1 text-xs text-moss">Address suggestions © OpenStreetMap contributors, via Photon.</p>
      ) : null}
    </div>
  );
}
