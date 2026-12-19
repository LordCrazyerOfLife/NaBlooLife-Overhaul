import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  // Workshop backend: one Function plus a public bucket for mod files.
  buckets: {
    "mod-files": { access: "public_read" },
  },
  functions: {
    workshop: {
      name: "Workshop API",
      source: "neon/workshop.ts",
    },
  },
  // Branch policy: per-branch tuning
  branch: (branch) => {
    if (branch.isDefault) {
      // Default branch: no overrides, uses project defaults
      return {};
    }
    if (!branch.exists) {
      // New non-default branches: auto-expire
      // Run `neon checkout <name>` to create a new branch with these settings
      return { ttl: "7d" };
    }
    // Existing branch: no changes
    return {};
  },
});
