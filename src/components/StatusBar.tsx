import { Flex, Text } from "@radix-ui/themes";
import { BatteryFull, Signal, Wifi } from "lucide-react";

const StatusBar = () => {
  return (
    <Flex align="center" className="status-bar" justify="between">
      <Text size="1" weight="medium">9:41</Text>
      <Flex align="center" gap="1">
        <Signal aria-hidden="true" size={13} />
        <Wifi aria-hidden="true" size={13} />
        <BatteryFull aria-hidden="true" size={15} />
      </Flex>
    </Flex>
  );
};

export default StatusBar;
