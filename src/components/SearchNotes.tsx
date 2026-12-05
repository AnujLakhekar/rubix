
import { Search } from "lucide-react";
import { TextField } from "@radix-ui/themes";
import type { SearchNotesProps } from "../types/types";

const SearchNotes = ({ value, onChange }: SearchNotesProps) => {
  return (
    <TextField.Root
      aria-label="Search notes"
      className="search-field"
      onChange={(event) => onChange(event.target.value)}
      placeholder="Search notes..."
      radius="large"
      size="2"
      value={value}
      variant="surface"
    >
      <TextField.Slot>
        <Search aria-hidden="true" size={16} />
      </TextField.Slot>
    </TextField.Root>
  );
};

export default SearchNotes;
