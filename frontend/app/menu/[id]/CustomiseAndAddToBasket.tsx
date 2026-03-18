"use client";

import { useState } from "react";
import { MenuItem } from "@/types/menu";
import CustomisationOptions, { CustomisationOption } from "./CustomisationOptions";
import { AddToBasketButton } from "./AddToBasketButton";

interface Props {
    item: MenuItem;
}

export default function CustomiseAndAddToBasket({ item }: Props) {
    const [selectedCustomisations, setSelectedCustomisations] = useState<CustomisationOption[]>([]);
  
    return (
      <>
        <CustomizationOptions onChange={setSelectedCustomisations} />
        <div className="mt-4">
          <AddToBasketButton
            item={item}
            customisations={selectedCustomisations}
          />
        </div>
      </>
    );
  }