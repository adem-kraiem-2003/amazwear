import { useState, type ChangeEvent } from "react";
import { CITIES } from "@/lib/cities";

const NOT_LISTED = "not-listed";

type Props = {
  governorate: string;
  control: {
    id: string;
    name: string;
    value: string;
    disabled: boolean;
    "aria-invalid"?: boolean;
    "aria-describedby"?: string;
  };
  onCity: (city: string) => void;
  className: string;
};

/** The governorate's cities, or a town typed by hand when it isn't among them. */
export default function CityField({ governorate, control, onCity, className }: Props) {
  const [choseOther, setChoseOther] = useState(false);
  const cities = CITIES[governorate] ?? [];
  // A city can also come from outside the list: put back or filled in by the browser.
  const isTyped = Boolean(governorate) && (choseOther || (control.value !== "" && !cities.includes(control.value)));
  const wrong = control["aria-invalid"] ? " error" : "";

  const pick = (e: ChangeEvent<HTMLSelectElement>) => {
    const isOther = e.target.value === NOT_LISTED;
    setChoseOther(isOther);
    onCity(isOther ? "" : e.target.value);
  };

  // Only the control that holds the answer is named: the form is read and focused by field name.
  return (
    <>
      <select
        id={control.id}
        name={isTyped ? undefined : control.name}
        value={isTyped ? NOT_LISTED : control.value}
        onChange={pick}
        disabled={control.disabled || !governorate}
        autoComplete={isTyped ? undefined : "address-level2"}
        aria-invalid={isTyped ? undefined : control["aria-invalid"]}
        aria-describedby={isTyped ? undefined : control["aria-describedby"]}
        aria-required
        className={`${className}${isTyped ? "" : wrong}${governorate ? "" : " text-outline"}`}
      >
        <option value="">{governorate ? "Choose your city" : "Choose a governorate first"}</option>
        {cities.map((city) => (
          <option key={city} value={city}>{city}</option>
        ))}
        {governorate && <option value={NOT_LISTED}>My town isn&apos;t listed</option>}
      </select>
      {isTyped && (
        <input
          {...control}
          id={`${control.id}-typed`}
          onChange={(e) => {
            setChoseOther(true);
            onCity(e.target.value);
          }}
          autoComplete="address-level2"
          maxLength={60}
          placeholder="Town name"
          aria-label="Town name"
          aria-required
          className={`${className}${wrong}`}
        />
      )}
    </>
  );
}
