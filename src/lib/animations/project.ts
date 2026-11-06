import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function scrollAccordion(node: HTMLElement) {
  gsap.registerPlugin(ScrollTrigger);

  const media = gsap.matchMedia();
  let disposed = false;

  media.add(
    "(min-width: 900px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)",
    () => {
      const panels = Array.from(
        node.querySelectorAll<HTMLElement>("[data-project-image]"),
      );
      const details = Array.from(
        node.querySelectorAll<HTMLElement>("[data-project-details]"),
      );

      if (panels.length < 2) return;

      node.classList.add("is-animated");
      gsap.set(panels, { flexGrow: 0 });
      gsap.set(panels[0], { flexGrow: 1 });
      gsap.set(details, { autoAlpha: 0, y: 12 });
      gsap.set(details[0], { autoAlpha: 1, y: 0 });

      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: node,
          start: "top 108px",
          end: () => `+=${window.innerHeight * panels.length * 0.8}`,
          pin: true,
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
      });

      panels.forEach((panel, index) => {
        if (index === 0) return;

        const position = index - 1 + 0.35;

        timeline
          .to(panels[index - 1], { flexGrow: 0, duration: 1 }, position)
          .to(panel, { flexGrow: 1, duration: 1 }, position)
          .to(
            details[index - 1],
            { autoAlpha: 0, y: -12, duration: 0.25 },
            position + 0.3,
          )
          .fromTo(
            details[index],
            { autoAlpha: 0, y: 12 },
            { autoAlpha: 1, y: 0, duration: 0.35 },
            position + 0.55,
          );
      });

      timeline.to({}, { duration: 0.35 });

      // A keyboard user reaching a collapsed image gets its full project view.
      const focusProject = (event: FocusEvent) => {
        const target = event.target;

        if (!(target instanceof Node)) return;

        const index = panels.findIndex((panel) => panel.contains(target));
        const trigger = timeline.scrollTrigger;

        if (index < 0 || !trigger) return;

        const time = index === 0 ? 0 : index + 0.35;
        const progress = time / timeline.duration();

        trigger.scroll(trigger.start + (trigger.end - trigger.start) * progress);
      };

      node.addEventListener("focusin", focusProject);

      return () => {
        node.removeEventListener("focusin", focusProject);
        node.classList.remove("is-animated");
      };
    },
  );

  void document.fonts.ready.then(() => {
    if (!disposed) ScrollTrigger.refresh();
  });

  return () => {
    disposed = true;
    media.revert();
  };
}
