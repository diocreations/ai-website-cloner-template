import { z } from "zod";

const animationSpec = z.object({
  type: z
    .enum([
      "fadeIn",
      "fadeInUp",
      "fadeInDown",
      "fadeInLeft",
      "fadeInRight",
      "scaleIn",
      "slideUp",
      "slideDown",
      "slideLeft",
      "slideRight",
      "stagger",
      "parallax",
      "countUp",
      "typewriter",
      "blur",
      "rotate",
    ])
    .describe("Animation type from the supported set"),
  trigger: z
    .enum(["onMount", "onScroll", "onHover", "onFocus", "onClick"])
    .describe("What event triggers the animation"),
  duration: z
    .number()
    .min(0.1)
    .max(3.0)
    .describe("Duration in seconds"),
  delay: z
    .number()
    .min(0)
    .max(2.0)
    .optional()
    .describe("Delay before animation starts in seconds"),
  ease: z
    .string()
    .optional()
    .describe("Easing function, e.g. 'easeOut', 'easeInOut', 'spring'"),
  staggerChildren: z
    .number()
    .optional()
    .describe("Delay between children for stagger animations in seconds"),
});

const enhancedComponentSchema = z.object({
  sectionType: z
    .string()
    .describe("Section identifier matching ui-design output"),
  jsx: z
    .string()
    .describe("The JSX string from ui-design output, now enhanced with Framer Motion components and animation props. Replace div/section with motion.div/motion.section where animations apply."),
  animations: z
    .array(animationSpec)
    .min(1)
    .describe("All animations applied to elements within this section"),
  motionImports: z
    .array(z.string())
    .describe("Required Framer Motion imports, e.g. 'motion', 'useInView', 'useScroll', 'AnimatePresence'"),
});

export const animationOutputSchema = z.object({
  enhancedComponents: z
    .array(enhancedComponentSchema)
    .min(4)
    .describe("Every section component enhanced with Framer Motion animations"),
});

export type AnimationOutput = z.infer<typeof animationOutputSchema>;
