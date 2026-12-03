import { useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Card,
  Flex,
  Grid,
  Heading,
  IconButton,
  Text,
} from "@radix-ui/themes";
import { LockKeyhole, MoreHorizontal } from "lucide-react";
import Profile from "../basic/Profile";
import SearchNotes from "../SearchNotes";
import TaskWindow from "../TaskWindow";
import NotesDock, {DockAction} from "../dock/Plus";


gsap.registerPlugin(useGSAP);

const taskGroups = [
  {
    id: "today",
    title: "Today Work",
    date: "Sun, 29 Jan 23",
    variant: "primary" as const,
    backgroundColor: "var(--blue-2)",
    color: "var(--blue-11)",
    tasks: [
      { id: "dev-phase", title: "Dev Phase", completed: true },
      { id: "design-lp", title: "Design LP", completed: false },
      { id: "exploration", title: "Exploration", completed: false },
    ],
  },
  {
    id: "todo",
    title: "To-Do List",
    date: "Sun, 29 Jan 23",
    variant: "default" as const,
    backgroundColor: "var(--blue-2)",
    color: "var(--blue-11)",
    tasks: [
      { id: "buy-phones", title: "Buy phones", completed: true },
      { id: "make-dessert", title: "Make dessert", completed: true },
      { id: "morning-run", title: "Morning run", completed: false },
    ],
  },
];

const notes = [
  {
    id: "purpose",
    title: "Purpose of life",
    description:
      "The most important aspect in the meaning of life. That builds the meaning and regard of life.",
    date: "Sun, 29 Jan 23",
  },
  {
    id: "inspiration",
    title: "Inspiration",
    description:
      "Feelings that can encourage someone to become even better and better.",
    date: "Sun, 29 Jan 23",
  },
];

const NotesWindow = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();

  const matches = (title: string, text = "") =>
    !normalizedQuery ||
    `${title} ${text}`.toLowerCase().includes(normalizedQuery);

  const visibleNotes = useMemo(
    () =>
      notes.filter((note) =>
        matches(note.title, `${note.description} ${note.date}`),
      ),
    [normalizedQuery],
  );

  const visibleTaskGroups = useMemo(
    () =>
      taskGroups.filter((group) =>
        matches(
          group.title,
          `${group.date} ${group.tasks.map((task) => task.title).join(" ")}`,
        ),
      ),
    [normalizedQuery],
  );

  const showLocked = matches("Private Note", "Locked Note");

  // 1. Initial mount entrance animations
  const { contextSafe } = useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(".notes-heading", {
        y: -16,
        opacity: 0,
        duration: 0.45,
      })
        .from(
          ".notes-search-wrap",
          {
            y: -12,
            opacity: 0,
            duration: 0.4,
          },
          "-=0.25",
        )
        .from(
          ".notes-animate-item",
          {
            y: 22,
            opacity: 0,
            scale: 0.96,
            duration: 0.45,
            stagger: 0.07,
            clearProps: "transform",
          },
          "-=0.2",
        );
    },
    { scope: containerRef },
  );

  // 2. Smooth reveal when search results update
  useGSAP(
    () => {
      if (!normalizedQuery) return;
      gsap.fromTo(
        ".notes-animate-item",
        { y: 12, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.32,
          stagger: 0.05,
          ease: "power2.out",
          clearProps: "transform",
        },
      );
    },
    { scope: containerRef, dependencies: [normalizedQuery] },
  );

  // 3. Card hover lift
  const handleCardHover = contextSafe(
    (target: HTMLElement, hovering: boolean) => {
      gsap.to(target, {
        y: hovering ? -3 : 0,
        scale: hovering ? 1.015 : 1,
        duration: 0.25,
        ease: "power2.out",
      });
    },
  );

  // 4. Locked card click shake + console log
  const handleLockedClick = contextSafe((target: HTMLElement, id: string) => {
    gsap
      .timeline()
      .to(target, { scale: 0.96, duration: 0.08, ease: "power2.in" })
      .to(target, { scale: 1, duration: 0.35, ease: "elastic.out(1, 0.5)" });

    gsap.fromTo(
      target.querySelector(".locked-icon"),
      { rotation: -12 },
      {
        rotation: 0,
        duration: 0.45,
        ease: "elastic.out(1.2, 0.35)",
      },
    );

    console.log(`Clicked on locked note with id: ${id}`);
  });

  const handleDockAction = (action: DockAction) => {
    console.log("Dock action:", action);
  };

  return (
    <Flex
      ref={containerRef}
      direction="column"
      gap="3"
      style={{
        width: "100%",
        maxWidth: 480,
        minHeight: "100vh",
        margin: "0 auto",
        paddingBottom: 12,
      }}
    >
      <Flex align="center" className="notes-heading" justify="between">
        <Heading size="4">My Notes</Heading>
        <Profile />
      </Flex>

      <div className="notes-search-wrap">
        <SearchNotes onChange={setQuery} value={query} />
      </div>

      <Grid
        className="notes-columns"
        columns="2"
        gap="2"
        align="start"
        style={{ flex: 1 }}
      >
        <Flex className="notes-stack" direction="column" gap="2">
          {visibleTaskGroups
            .filter((group) => group.id === "today")
            .map((group) => (
              <div
                key={group.id}
                className="notes-animate-item"
                onMouseEnter={(e) => handleCardHover(e.currentTarget, true)}
                onMouseLeave={(e) => handleCardHover(e.currentTarget, false)}
              >
                <TaskWindow {...group} />
              </div>
            ))}
          {visibleNotes
            .filter((note) => note.id === "purpose")
            .map((note) => (
              <div
                key={note.id}
                className="notes-animate-item"
                onMouseEnter={(e) => handleCardHover(e.currentTarget, true)}
                onMouseLeave={(e) => handleCardHover(e.currentTarget, false)}
              >
                <NoteCard {...note} />
              </div>
            ))}
        </Flex>

        <Flex className="notes-stack" direction="column" gap="2">
          {showLocked && (
            <div
              className="notes-animate-item"
              onMouseEnter={(e) => handleCardHover(e.currentTarget, true)}
              onMouseLeave={(e) => handleCardHover(e.currentTarget, false)}
            >
              <LockedCard id="locked-note" onCardClick={handleLockedClick} />
            </div>
          )}
          {visibleTaskGroups
            .filter((group) => group.id === "todo")
            .map((group) => (
              <div
                key={group.id}
                className="notes-animate-item"
                onMouseEnter={(e) => handleCardHover(e.currentTarget, true)}
                onMouseLeave={(e) => handleCardHover(e.currentTarget, false)}
              >
                <TaskWindow {...group} />
              </div>
            ))}
          {visibleNotes
            .filter((note) => note.id === "inspiration")
            .map((note) => (
              <div
                key={note.id}
                className="notes-animate-item"
                onMouseEnter={(e) => handleCardHover(e.currentTarget, true)}
                onMouseLeave={(e) => handleCardHover(e.currentTarget, false)}
              >
                <NoteCard {...note} />
              </div>
            ))}
        </Flex>
      </Grid>

      {visibleTaskGroups.length === 0 &&
        visibleNotes.length === 0 &&
        !showLocked && (
          <Flex align="center" justify="center" py="6">
            <Text align="center" className="empty-search" color="gray" size="2">
              No notes found.
            </Text>
          </Flex>
        )}

      <NotesDock onAction={handleDockAction} />
    </Flex>
  );
};

type NoteCardProps = (typeof notes)[number];

const NoteCard = ({ title, description, date }: NoteCardProps) => (
  <Card
    className="note-card"
    size="1"
    variant="surface"
    style={{
      backgroundColor: "var(--gray-2)",
      border: "1px solid var(--gray-a6)",
      color: "var(--gray-12)",
    }}
  >
    <Flex direction="column" gap="1">
      <Flex align="center" justify="between">
        <Heading size="2" style={{ color: "var(--gray-12)" }}>
          {title}
        </Heading>
        <IconButton
          aria-label={`More options for ${title}`}
          size="1"
          variant="ghost"
          color="gray"
        >
          <MoreHorizontal aria-hidden="true" size={15} />
        </IconButton>
      </Flex>
      <Text className="note-description" color="gray" size="1">
        {description}
      </Text>
      <Text className="note-date" color="gray" size="1" mt="1">
        {date}
      </Text>
    </Flex>
  </Card>
);

const LockedCard = ({
  id,
  onCardClick,
}: {
  id: string;
  onCardClick: (target: HTMLElement, id: string) => void;
}) => (
  <Card
    aria-label="Locked note"
    className="locked-card"
    size="1"
    variant="surface"
    style={{
      backgroundColor: "var(--gray-2)",
      border: "1px solid var(--gray-a7)",
      color: "var(--gray-11)",
      cursor: "pointer",
    }}
    onClick={(e) => onCardClick(e.currentTarget, id)}
  >
    <Flex align="center" direction="column" gap="1" justify="center" py="4">
      <LockKeyhole className="locked-icon" aria-hidden="true" size={22} />
      <Text size="1" weight="medium">
        Locked Note
      </Text>
    </Flex>
  </Card>
);

export default NotesWindow;