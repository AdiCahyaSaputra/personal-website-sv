<script lang="ts">
  import HallSection from "@/components/section/hall-section.svelte";
  import ProjectSection from "@/components/section/project-section.svelte";
  import SkillSection from "@/components/section/skill-section.svelte";
  import ExperienceSection from "@/components/section/experience-section.svelte";
  import ContactSection from "@/components/section/contact-section.svelte";
</script>

<main id="main" tabindex="-1" class="relative overflow-x-clip bg-background">
  <HallSection />
  <ProjectSection />
  <SkillSection />
  <ExperienceSection />
</main>

<ContactSection />
