import { useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Flex, Heading } from "@radix-ui/themes";
import Profile from "../basic/Profile";
import SearchNotes from "../SearchNotes";
import NotesDock from "../dock/Plus";
import type { DockAction, Task } from "../../types/types";
import NoteCard from "./components/NoteCard";
import { initialItems } from "./data";

gsap.registerPlugin(useGSAP);

export default function NotesWindow() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<Task[]>(initialItems);
  const [searchQuery, setSearchQuery] = useState("");

  useGSAP(
    () => {
      gsap.from(".note-card", {
        y: 16,
        opacity: 0,
        duration: 0.4,
        stagger: 0.06,
        ease: "power2.out",
      });
    },
    { scope: containerRef },
  );

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return items;

    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query) ||
        item.tasks?.some((task) => task.title.toLowerCase().includes(query)),
    );
  }, [items, searchQuery]);

  const [leftColumn, rightColumn] = useMemo(() => {
    const left: Task[] = [];
    const right: Task[] = [];

    filteredItems.forEach((item, index) => {
      if (index % 2 === 0) left.push(item);
      else right.push(item);
    });

    return [left, right];
  }, [filteredItems]);

  const handleToggleTask = (groupId: string, subTaskId: string) => {
    setItems((previousItems) =>
      previousItems.map((item) =>
        item.id === groupId && item.tasks
          ? {
              ...item,
              tasks: item.tasks.map((task) =>
                task.id === subTaskId
                  ? { ...task, completed: !task.completed }
                  : task,
              ),
            }
          : item,
      ),
    );
  };

  const handleUnlockCard = (groupId: string) => {
    setItems((previousItems) =>
      previousItems.map((item) =>
        item.id === groupId ? { ...item, variant: "default" } : item,
      ),
    );
  };

  const handleMenuClick = (groupId: string) => {
    console.log("Menu clicked for card:", groupId);
  };

  return (
    <Flex
      ref={containerRef}
      direction="column"
      gap="4"
      p="4"
      width="100%"
      height="100%"
      style={{
        position: "relative",
        overflow: "hidden",
        backgroundColor: "var(--gray-2)",
      }}
    >
      <Flex justify="between" align="center" width="100%" pt="1">
        <Heading size="6" weight="bold" style={{ letterSpacing: "-0.02em" }}>
          My Notes
        </Heading>
        <Profile />
      </Flex>

      <Flex justify="center" width="100%">
        <SearchNotes value={searchQuery} onChange={setSearchQuery} />
      </Flex>

      <Flex
        gap="3"
        width="100%"
        height="100%"
        align="start"
        style={{ overflowY: "auto", paddingBottom: "92px" }}
      >
        {[leftColumn, rightColumn].map((column, columnIndex) => (
          <Flex
            key={columnIndex}
            direction="column"
            gap="3"
            style={{ flex: 1, minWidth: 0 }}
          >
            {column.map((item) => (
              <div
                key={item.id}
                className="note-card"
                style={{ width: "100%" }}
              >
                <NoteCard
                  task={item}
                  onToggleTask={handleToggleTask}
                  onUnlock={handleUnlockCard}
                  onMenuClick={handleMenuClick}
                />
              </div>
            ))}
          </Flex>
        ))}
      </Flex>

      <Flex
        justify="center"
        align="end"
        width="21rem"
        style={{
          position: "fixed",
          bottom: 22,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 10,
        }}
      >
        <NotesDock
          onAction={(action: DockAction) => {
            console.log("Dock action:", action);
          }}
        />
      </Flex>
    </Flex>
  );
}
