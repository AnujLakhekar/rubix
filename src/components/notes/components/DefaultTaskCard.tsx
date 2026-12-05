import { Flex, Heading, IconButton, Text } from "@radix-ui/themes";
import { Check, MoreHorizontal } from "lucide-react";
import { formatRelativeDate } from "../../../utils/date";
import type { TaskCardProps } from "../../../types/types";

export default function DefaultTaskCard({
  task,
  onToggleTask,
  onMenuClick,
}: TaskCardProps) {
  return (
    <Flex
      direction="column"
      justify="between"
      p="4"
      style={{
        backgroundColor: "var(--color-panel-solid)",
        borderRadius: "22px",
        minWidth: 0,
        overflow: "hidden",
        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.03)",
      }}
    >
      <Flex justify="between" align="start" gap="2" mb="3">
        <Heading
          size="3"
          weight="bold"
          style={{ lineHeight: 1.25, wordBreak: "break-word" }}
        >
          {task.title}
        </Heading>
        <IconButton
          aria-label={`More options for ${task.title}`}
          variant="ghost"
          size="1"
          color="gray"
          onClick={() => onMenuClick?.(task.id)}
          style={{ flexShrink: 0, cursor: "pointer" }}
        >
          <MoreHorizontal size={18} />
        </IconButton>
      </Flex>

      {task.description && (
        <Text
          size="2"
          color="gray"
          style={{
            whiteSpace: "pre-line",
            lineHeight: 1.45,
          }}
        >
          {task.description}
        </Text>
      )}

      {task.tasks && (
        <Flex direction="column" gap="2" width="100%">
          {task.tasks.map((item) => (
            <Flex
              key={item.id}
              align="center"
              gap="2"
              px="2"
              py="2"
              onClick={() => onToggleTask?.(task.id, item.id)}
              style={{
                backgroundColor: "var(--gray-3)",
                borderRadius: "9999px",
                cursor: "pointer",
                width: "100%",
                minWidth: 0,
                boxSizing: "border-box",
              }}
            >
              <Flex
                align="center"
                justify="center"
                style={{
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  backgroundColor: item.completed ? "#2563EB" : "transparent",
                  border: item.completed
                    ? "none"
                    : "1.5px solid var(--gray-7)",
                  flexShrink: 0,
                }}
              >
                {item.completed && (
                  <Check size={12} strokeWidth={3} color="#FFFFFF" />
                )}
              </Flex>

              <Text
                size="2"
                weight="medium"
                style={{
                  color: item.completed ? "var(--gray-9)" : "var(--gray-12)",
                  textDecoration: item.completed ? "line-through" : "none",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {item.title}
              </Text>
            </Flex>
          ))}
        </Flex>
      )}

      <Text size="1" color="gray" mt="3">
        {formatRelativeDate(task.date)}
      </Text>
    </Flex>
  );
}
