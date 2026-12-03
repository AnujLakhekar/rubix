import { useState } from "react";
import {
  Box,
  Checkbox,
  Flex,
  Heading,
  IconButton,
  Text,
} from "@radix-ui/themes";
import { MoreHorizontal } from "lucide-react";

type Task = {
  id: string;
  title: string;
  completed: boolean;
};

type TaskWindowProps = {
  title: string;
  date: string;
  tasks: Task[];
  variant?: "primary" | "default";
};

const TaskWindow = ({
  title,
  date,
  tasks,
  variant = "default",
}: TaskWindowProps) => {
  const isPrimary = variant === "primary";
  const [completedTasks, setCompletedTasks] = useState(
    () =>
      new Set(tasks.filter((task) => task.completed).map((task) => task.id)),
  );

  return (
    <Box
      style={{
        border: "1px solid var(--gray-6)",
        borderRadius: "var(--radius-4)",
      }}
      p="2"
    >
      <Flex align="center" justify="between" gap="2">
        <Heading size="2">{title}</Heading>
        <IconButton
          aria-label={`More options for ${title}`}
          size="1"
          variant="ghost"
        >
          <MoreHorizontal aria-hidden="true" size={16} />
        </IconButton>
      </Flex>
      <Flex className="task-list" direction="column" gap="2">
        {tasks.map((task) => (
          <label className="task-row" key={task.id}>
            <Checkbox
              checked={completedTasks.has(task.id)}
              onCheckedChange={(checked) =>
                setCompletedTasks((current) => {
                  const next = new Set(current);
                  if (checked) next.add(task.id);
                  else next.delete(task.id);
                  return next;
                })
              }
              size="1"
            />
            <Text
              size="1"
              style={{
                color: "#111113",
                textDecoration: completedTasks.has(task.id)
                  ? "line-through"
                  : "none",
              }}
            >
              {task.title}
            </Text>
          </label>
        ))}
      </Flex>
      <Text
        className="task-date"
        color={isPrimary ? undefined : "gray"}
        size="1"
      >
        {date}
      </Text>
    </Box>
  );
};

export default TaskWindow;