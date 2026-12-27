import { CATEGORIES, type Category } from "../data";

export default function CategoryPicker({ value, onChange }: { value: Category; onChange: (c: Category) => void }) {
  return (
    <fieldset className="a-seg">
      <legend>Category</legend>
      <div>
        {CATEGORIES.map((c) => (
          <label key={c}>
            <input type="radio" name="category" checked={value === c} onChange={() => onChange(c)} />
            <span>{c}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
