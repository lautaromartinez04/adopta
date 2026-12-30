import type { AgeCategory, AgeUnit } from "@prisma/client";

export function computeAgeFields(input: {
  ageValue?: number | null;
  ageUnit?: AgeUnit | null;
}): {
  ageCategory: AgeCategory;
  ageValue: number | null;
  ageUnit: AgeUnit;
  ageText: string | null;
} {
  const unit: AgeUnit = input.ageUnit ?? "UNKNOWN";
  const val =
    typeof input.ageValue === "number" && Number.isFinite(input.ageValue) && input.ageValue > 0
      ? Math.floor(input.ageValue)
      : null;

  if (unit === "UNKNOWN" || val === null) {
    return {
      ageCategory: "ADULT",
      ageValue: null,
      ageUnit: "UNKNOWN",
      ageText: "Edad desconocida",
    };
  }

  if (unit === "MONTHS") {
    let ageCategory: AgeCategory = "BABY";
    if (val < 12) ageCategory = "BABY";
    else if (val < 24) ageCategory = "YOUNG";
    else if (val < 84) ageCategory = "ADULT";
    else ageCategory = "SENIOR";

    return {
      ageCategory,
      ageValue: val,
      ageUnit: "MONTHS",
      ageText: val === 1 ? "1 mes" : `${val} meses`,
    };
  }

  // YEARS
  let ageCategory: AgeCategory = "ADULT";
  if (val < 1) ageCategory = "BABY";
  else if (val <= 2) ageCategory = "YOUNG";
  else if (val <= 7) ageCategory = "ADULT";
  else ageCategory = "SENIOR";

  return {
    ageCategory,
    ageValue: val,
    ageUnit: "YEARS",
    ageText: val === 1 ? "1 año" : `${val} años`,
  };
}
