import { Flex, Heading, IconButton, Text } from "@radix-ui/themes";
import { Check, MoreHorizontal } from "lucide-react";
import { formatRelativeDate } from "../../../utils/date";
import type { TaskCardProps } from "../../../types/types";

export default function CheckboxTaskCard({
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
        backgroundColor: "#2563EB",
        borderRadius: "22px",
        color: "#FFFFFF",
        minWidth: 0,
        overflow: "hidden",
        boxShadow: "0 8px 20px rgba(37, 99, 235, 0.25)",
      }}
    >
      <Flex justify="between" align="start" gap="2" mb="3">
        <Heading
          size="3"
          weight="bold"
          style={{ color: "#FFFFFF", lineHeight: 1.25, wordBreak: "break-word" }}
        >
          {task.title}
        </Heading>
        <IconButton
          aria-label={`More options for ${task.title}`}
          variant="ghost"
          size="1"
          onClick={() => onMenuClick?.(task.id)}
          style={{ color: "#FFFFFF", cursor: "pointer", flexShrink: 0 }}
        >
          <MoreHorizontal size={18} />
        </IconButton>
      </Flex>

      <Flex direction="column" gap="2" width="100%">
        {task.tasks?.map((item) => (
          <Flex
            key={item.id}
            align="center"
            gap="2"
            px="2"
            py="2"
            onClick={() => onToggleTask?.(task.id, item.id)}
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.14)",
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
                backgroundColor: item.completed ? "#FFFFFF" : "transparent",
                border: item.completed
                  ? "none"
                  : "1.5px solid rgba(255, 255, 255, 0.7)",
                flexShrink: 0,
              }}
            >
              {item.completed && (
                <Check size={12} strokeWidth={3} color="#2563EB" />
              )}
            </Flex>

            <Text
              size="2"
              weight="medium"
              style={{
                color: item.completed ? "rgba(255, 255, 255, 0.65)" : "#FFFFFF",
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

      <Text size="1" mt="3" style={{ color: "rgba(255, 255, 255, 0.8)" }}>
        {formatRelativeDate(task.date)}
      </Text>
    </Flex>
  );
}
