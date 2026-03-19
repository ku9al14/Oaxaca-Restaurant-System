"use client";

import { useState } from "react";
import { Ingredient, Modification } from "@/types/menu";
import { Plus, Minus } from "lucide-react";

interface Props {
  ingredients: Ingredient[];
  onChange?: (modifications: Modification[], labels: string[]) => void;
}

export default function CustomisationOptions({ ingredients, onChange }: Props) {
  // Track state per ingredient: 'none' | 'add' | 'remove'
  const [selections, setSelections] = useState<Record<number, 'add' | 'remove' | 'none'>>({});

  const toggle = (ingredient: Ingredient, action: 'add' | 'remove') => {
    const current = selections[ingredient.id] || 'none';
    const next: 'add' | 'remove' | 'none' = current === action ? 'none' : action;

    const newSelections: Record<number, 'add' | 'remove' | 'none'> = { ...selections, [ingredient.id]: next };
    setSelections(newSelections);

    // Build modifications and labels from current state
    const modifications: Modification[] = [];
    const labels: string[] = [];
    for (const ing of ingredients) {
      const sel = newSelections[ing.id] || 'none';
      if (sel !== 'none') {
        modifications.push({ ingredient: ing.id, action: sel });
        labels.push(sel === 'add' ? `Add ${ing.name}` : `No ${ing.name}`);
      }
    }
    onChange?.(modifications, labels);
  };

  if (!ingredients || ingredients.length === 0) {
    return null;
  }

  return (
    <div className="mb-8">
      <h2 className="font-serif text-2xl text-foreground mb-4">
        Customise your order
      </h2>

      <div className="flex flex-col gap-3">
        {ingredients.map((ingredient) => {
          const current = selections[ingredient.id] || 'none';
          const extraPrice = parseFloat(ingredient.extra_price);

          return (
            <div
              key={ingredient.id}
              className="flex items-center justify-between rounded-lg border border-border p-3"
            >
              <span className="font-sans text-sm text-foreground">
                {ingredient.name}
                {extraPrice > 0 && (
                  <span className="text-muted-foreground ml-1">(+£{extraPrice.toFixed(2)})</span>
                )}
              </span>

              <div className="flex gap-2">
                {/* Remove button */}
                <button
                  onClick={() => toggle(ingredient, 'remove')}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    current === 'remove'
                      ? 'bg-red-100 text-red-700 border border-red-300'
                      : 'bg-muted text-muted-foreground hover:bg-red-50 hover:text-red-600'
                  }`}
                >
                  <Minus className="h-3 w-3" />
                  Remove
                </button>

                {/* Add button */}
                <button
                  onClick={() => toggle(ingredient, 'add')}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    current === 'add'
                      ? 'bg-green-100 text-green-700 border border-green-300'
                      : 'bg-muted text-muted-foreground hover:bg-green-50 hover:text-green-600'
                  }`}
                >
                  <Plus className="h-3 w-3" />
                  Add{extraPrice > 0 && ` +£${extraPrice.toFixed(2)}`}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
