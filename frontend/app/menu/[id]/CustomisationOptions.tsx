"use client";

import { useState } from "react";

export type CustomisationOption =
  | "No onions"
  | "Extra cheese"
  | "Extra sauce";

interface Props {
  onChange?: (selected: CustomisationOption[]) => void;
}

const OPTIONS: CustomisationOption[] = [
  "No onions",
  "Extra cheese",
  "Extra sauce",
];

export default function CustomizationOptions({ onChange }: Props) {
  const [selected, setSelected] = useState<CustomisationOption[]>([]);

  const toggleOption = (option: CustomisationOption) => {
    const next = selected.includes(option)
      ? selected.filter((item) => item !== option)
      : [...selected, option];

    setSelected(next);
    onChange?.(next);
  };

  return (
    <div className="mb-8">
      <h2 className="font-serif text-2xl text-foreground mb-4">
        Customise your order
      </h2>

      <div className="flex flex-col gap-3">
        {OPTIONS.map((option) => (
          <label
            key={option}
            className="flex items-center gap-3 rounded-lg border border-border p-3 cursor-pointer hover:bg-muted/50 transition-colors"
          >
            <input
              type="checkbox"
              checked={selected.includes(option)}
              onChange={() => toggleOption(option)}
              className="w-4 h-4 accent-primary"
            />
            <span className="font-sans text-sm text-foreground">{option}</span>
          </label>
        ))}
      </div>
    </div>
  );
}