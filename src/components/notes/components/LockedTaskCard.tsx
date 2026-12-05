import { Flex, Heading, Text } from "@radix-ui/themes";
import { Lock } from "lucide-react";
import type { LockedTaskCardProps } from "../../../types/types";

export default function LockedTaskCard({
  task,
  onUnlock,
}: LockedTaskCardProps) {
  return (
    <Flex
      direction="column"
      justify="center"
      align="center"
      p="4"
      onClick={onUnlock}
      style={{
        position: "relative",
        backgroundColor: "var(--gray-4)",
        borderRadius: "22px",
        minHeight: "155px",
        overflow: "hidden",
        cursor: "pointer",
      }}
    >
      <Flex
        direction="column"
        gap="2"
        p="4"
        style={{
          position: "absolute",
          inset: 0,
          filter: "blur(6px)",
          opacity: 0.45,
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        <Heading size="4" weight="bold">
          {task.title}
        </Heading>
        <Text size="2">{task.description}</Text>
      </Flex>

      <Flex
        direction="column"
        align="center"
        justify="center"
        gap="2"
        style={{ position: "relative", zIndex: 1 }}
      >
        <Lock size={28} fill="#FFFFFF" color="#FFFFFF" />
        <Text
          size="2"
          weight="bold"
          style={{
            color: "#FFFFFF",
            textShadow: "0 1px 6px rgba(0, 0, 0, 0.25)",
          }}
        >
          Locked Note
        </Text>
      </Flex>
    </Flex>
  );
}
