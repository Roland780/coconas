"use client";
import { IconHeart } from "./icons";
import { useInterest, type InterestItem } from "./Interest";

export default function QuickAdd({ item }: { item: InterestItem }) {
  const { has, toggle } = useInterest();
  const on = has(item.id);
  return (
    <button
      type="button"
      className={`quick${on ? " on" : ""}`}
      aria-label={on ? "Eltávolítás az érdeklődési listából" : "Érdekel – hozzáadás a listához"}
      aria-pressed={on}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(item);
      }}
    >
      <IconHeart />
    </button>
  );
}
