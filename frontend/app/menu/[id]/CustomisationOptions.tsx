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