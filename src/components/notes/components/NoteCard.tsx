import CheckboxTaskCard from "./CheckboxTaskCard";
import DefaultTaskCard from "./DefaultTaskCard";
import LockedTaskCard from "./LockedTaskCard";
import type { TaskCardProps } from "../../../types/types";

export default function NoteCard(props: TaskCardProps) {
  switch (props.task.variant) {
    case "checkbox":
      return <CheckboxTaskCard {...props} />;
    case "locked":
      return (
        <LockedTaskCard
          task={props.task}
          onUnlock={() => props.onUnlock?.(props.task.id)}
        />
      );
    case "default":
    default:
      return <DefaultTaskCard {...props} />;
  }
}
