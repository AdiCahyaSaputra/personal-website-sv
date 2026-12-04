let returningSlug = $state<string | null>(null);
let dockCallback: ((slug: string) => boolean) | null = null;

export const projectMorph = {
  get returningSlug(): string | null {
    return returningSlug;
  },
  beginReturn(slug: string) {
    returningSlug = slug;
  },
  dockReturningPreview(): boolean {
    if (!returningSlug || !dockCallback) return false;

    return dockCallback(returningSlug);
  },
  clearReturn(expectedSlug?: string) {
    if (expectedSlug && returningSlug !== expectedSlug) return;

    returningSlug = null;
  },
  registerDock(callback: (slug: string) => boolean) {
    dockCallback = callback;

    return () => {
      if (dockCallback === callback) {
        dockCallback = null;
      }
    };
  },
};
