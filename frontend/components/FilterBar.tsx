"use client";

export type MenuFilters = {
  vegetarianOnly: boolean;
  glutenFreeOnly: boolean;
};

type Props = {
  filters: MenuFilters;
  onChange: (next: MenuFilters) => void;
  onClear?: () => void;
};

export default function FilterBar({ filters, onChange, onClear }: Props) {
  return (
    <section className="mt-6 flex flex-wrap items-center gap-4 rounded-xl border p-4">
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={filters.vegetarianOnly}
          onChange={(e) =>
            onChange({ ...filters, vegetarianOnly: e.target.checked })
          }
        />
        Vegetarian
      </label>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={filters.glutenFreeOnly}
          onChange={(e) =>
            onChange({ ...filters, glutenFreeOnly: e.target.checked })
          }
        />
        Gluten-free
      </label>

      <button
        className="ml-auto rounded-lg border px-3 py-1 text-sm"
        onClick={() => {
          onChange({ vegetarianOnly: false, glutenFreeOnly: false });
          onClear?.();
        }}
        type="button"
      >
        Clear
      </button>
    </section>
  );
}

