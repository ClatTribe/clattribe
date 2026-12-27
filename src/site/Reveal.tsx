"use client";
import { motion, useReducedMotion } from "framer-motion";

/* Brings a block in as it enters the screen. `order` staggers siblings. */
export default function Reveal({
  children,
  order = 0,
  className,
}: {
  children: React.ReactNode;
  order?: number;
  className?: string;
}) {
  const still = useReducedMotion();
  return (
    <motion.div
      className={className ? `ct-reveal ${className}` : "ct-reveal"}
      initial={still ? false : { opacity: 0, y: 44 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.8, delay: order * 0.09, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
