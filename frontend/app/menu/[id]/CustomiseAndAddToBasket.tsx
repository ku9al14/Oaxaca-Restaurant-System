"use client";

import { useState } from "react";
import { MenuItem, Modification } from "@/types/menu";
import CustomisationOptions from "./CustomisationOptions";
import { AddToBasketButton } from "./AddToBasketButton";

interface Props {
    item: MenuItem;
}

export default function CustomiseAndAddToBasket({ item }: Props) {
    const [modifications, setModifications] = useState<Modification[]>([]);
    const [labels, setLabels] = useState<string[]>([]);

    const handleChange = (mods: Modification[], newLabels: string[]) => {
        setModifications(mods);
        setLabels(newLabels);
    };

    return (
      <>
        <CustomisationOptions
          ingredients={item.ingredient_details || []}
          onChange={handleChange}
        />
        <div className="mt-4">
          <AddToBasketButton
            item={item}
            customisations={labels}
            modifications={modifications}
          />
        </div>
      </>
    );
  }
