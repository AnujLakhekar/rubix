import { useState } from "react";
import {
  Box,
  Button,
  Card,
  Checkbox,
  Flex,
  Heading,
  IconButton,
  Separator,
  Text,
} from "@radix-ui/themes";
import {
  AlignCenter,
  AlignLeft,
  Bold,
  ChevronLeft,
  Italic,
  List,
  Underline,
} from "lucide-react";
import StatusBar from "./StatusBar";

const reminders = [
  { id: "wake", label: "Get up before 5am", checked: true },
  { id: "breakfast", label: "Take time for breakfast", checked: true },
  { id: "exercise", label: "Go for a walk", checked: false },
];

const EditorWindow = () => {
  const [checked, setChecked] = useState(
    () => new Set(reminders.filter((item) => item.checked).map((item) => item.id)),
  );

  return (
    <Card className="phone-screen editor-screen" size="2">
      <StatusBar />
      <Flex align="center" className="editor-actions" justify="between">
        <Button size="1" variant="ghost">
          <ChevronLeft aria-hidden="true" size={16} />
          Back
        </Button>
        <IconButton aria-label="Edit note" size="2" variant="soft">
          <Bold aria-hidden="true" size={16} />
        </IconButton>
      </Flex>

      <Text className="editor-date" color="gray" size="1">
        Sun, 29 Jan 23
      </Text>
      <Heading className="editor-title" size="5">
        Purpose of life
      </Heading>
      <Text className="editor-body" size="2">
        The meaning of life is built from the small things that help us feel
        present, connected, and curious.
      </Text>
      <Text className="editor-subheading" size="2" weight="medium">
        A few reminders
      </Text>
      <Flex className="reminder-list" direction="column" gap="3">
        {reminders.map((item) => (
          <label className="reminder-row" key={item.id}>
            <Checkbox
              checked={checked.has(item.id)}
              onCheckedChange={(value) =>
                setChecked((current) => {
                  const next = new Set(current);
                  if (value) next.add(item.id);
                  else next.delete(item.id);
                  return next;
                })
              }
              size="2"
            />
            <Text size="1">{item.label}</Text>
          </label>
        ))}
      </Flex>

      <Card className="formatting-panel" size="1">
        <Flex align="center" justify="between">
          <Text size="2" weight="medium">Text format</Text>
          <Box className="format-handle" />
        </Flex>
        <Separator className="format-separator" size="4" />
        <Flex gap="2" wrap="wrap">
          <IconButton aria-label="Bold" size="2" variant="soft"><Bold size={15} /></IconButton>
          <IconButton aria-label="Italic" size="2" variant="soft"><Italic size={15} /></IconButton>
          <IconButton aria-label="Underline" size="2" variant="soft"><Underline size={15} /></IconButton>
          <IconButton aria-label="Bulleted list" size="2" variant="soft"><List size={15} /></IconButton>
          <IconButton aria-label="Align left" size="2" variant="soft"><AlignLeft size={15} /></IconButton>
          <IconButton aria-label="Align center" size="2" variant="soft"><AlignCenter size={15} /></IconButton>
        </Flex>
      </Card>
    </Card>
  );
};

export default EditorWindow;
