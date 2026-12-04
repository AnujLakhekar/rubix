import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Button, Flex, Heading, Text } from "@radix-ui/themes";
import { ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

gsap.registerPlugin(useGSAP);

const bars = [48, 62, 70, 84, 96, 110, 124, 138, 150, 164, 174, 170, 166, 162];

type OnboardingCardProps = {
  onContinue?: () => void;
};

const OnboardingCard = ({ onContinue }: OnboardingCardProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const navigate = useNavigate();

  const { contextSafe } = useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // 1. Staggered wave rise for the chart bars from the bottom
      tl.from(".chart-bar", {
        scaleY: 0,
        opacity: 0,
        transformOrigin: "bottom center",
        duration: 0.65,
        stagger: {
          each: 0.035,
          from: "start",
        },
        ease: "back.out(1.4)",
      })
        // 2. Title & description smooth upward reveal
        .from(
          ".onboarding-title",
          {
            y: 22,
            opacity: 0,
            duration: 0.5,
          },
          "-=0.35",
        )
        .from(
          ".onboarding-description",
          {
            y: 16,
            opacity: 0,
            duration: 0.45,
          },
          "-=0.3",
        )
        // 3. Continue button pop-in
        .from(
          ".onboarding-button",
          {
            scale: 0.6,
            opacity: 0,
            duration: 0.45,
            ease: "back.out(1.8)",
          },
          "-=0.25",
        );

      // 4. Subtle continuous breathing wave on the bars after entrance
      gsap.to(".chart-bar", {
        scaleY: 0.92,
        transformOrigin: "bottom center",
        duration: 1.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: {
          each: 0.08,
          from: "start",
        },
        delay: 0.9,
      });
    },
    { scope: containerRef },
  );

  // 5. Interactive hover & press micro-animations on the Continue button
  const handleButtonHover = contextSafe((hovering: boolean) => {
    gsap.to(".onboarding-button", {
      scale: hovering ? 1.08 : 1,
      duration: 0.22,
      ease: "power2.out",
    });
    gsap.to(".onboarding-chevron", {
      x: hovering ? 3 : 0,
      duration: 0.22,
      ease: "power2.out",
    });
  });

  const handleContinueClick = contextSafe(() => {
    gsap
      .timeline({
        onComplete: () => onContinue?.(),
      })
      .to(".onboarding-button", {
        scale: 0.9,
        duration: 0.1,
        ease: "power2.in",
      })
      .to(".onboarding-button", {
        scale: 1,
        duration: 0.25,
        ease: "back.out(1.7)",
      });  

      navigate("/notes")
  });

  return (
    <Flex
      ref={containerRef}
      direction="column"
      align="center"
      justify="center"
      gap="5"
      style={{ minHeight: "90vh", width: "100%" }}
    >
      <Flex
        aria-hidden="true"
        className="chart-area"
        align="center"
        justify="center"
      >
        <Flex
          className="absolute top-[-1%] chart-bars"
          align="end"
          justify="center"
          gap="1"
        >
          {bars.map((height, index) => (
            <span
              className={`chart-bar ${index < 10 ? "chart-bar-teal" : "chart-bar-orange"}`}
              key={index}
              style={{ height }}
            />
          ))}
        </Flex>
      </Flex>

      <Flex
        className="onboarding-copy"
        direction="column"
        align="center"
        justify="center"
        gap="3"
      >
        <Heading align="center" className="onboarding-title" size="6">
          Write everything.
          <br />
          Keep what matters.
        </Heading>
        <Text
          align="center"
          className="onboarding-description"
          color="gray"
          size="2"
        >
          A calm place for your thoughts, plans, and the little things you want
          to remember.
        </Text>
        <Button
          aria-label="Continue"
          className="onboarding-button"
          radius="full"
          size="3"
          style={{ cursor: "pointer" }}
          onMouseEnter={() => handleButtonHover(true)}
          onMouseLeave={() => handleButtonHover(false)}
          onClick={handleContinueClick}
        >
          <ChevronRight
            className="onboarding-chevron"
            aria-hidden="true"
            size={22}
          />
        </Button>
      </Flex>
    </Flex>
  );
};

export default OnboardingCard;