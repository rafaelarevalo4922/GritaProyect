/** GENERATED — every rule card has at least one property test. */
import { describe, expect, it } from "vitest";
import { readdirSync } from "fs";
import path from "path";

describe("rule card coverage", () => {
  it("emits a generated test file per card", () => {
    const ids = ["added_floors_no_engineer","adjacent_different_height","adobe_multistorey_high_hazard","call_civil_defense_if_unsafe_feeling","combo_previous_damage_unrepaired","crack_01_plaster_only_map_pattern_hairline","crack_02_partition_wall_diagonal_fine","crack_03_partition_wall_diagonal_wide","crack_04_load_bearing_wall_diagonal_hairline","crack_05_load_bearing_wall_diagonal_fine","crack_06_load_bearing_wall_diagonal_wide","crack_07_column_horizontal_hairline","crack_08_column_horizontal_fine","crack_09_column_diagonal_fine","crack_10_beam_diagonal_fine","crack_11_foundation_base_diagonal_fine","crack_12_foundation_base_diagonal_wide","crack_13_load_bearing_wall_diagonal_very_wide","deterioration","diagonal_unknown_with_previous_damage","discuss_reinforcement","engineer_review","growing_structural_crack","heavy_roof_or_tank","hollow_poor_masonry","immediate_precautions","irregular_shape","maintenance_tips","monitor_cracks_monthly","no_plans_or_permit","open_ground_floor","open_ground_plus_added_floors","overhanging_upper_floors","previous_damage_unrepaired","recheck_reminder","short_columns","thin_columns","urm_tall_high_hazard"];
    const dir = path.join(process.cwd(), "tests/property/rules");
    for (const id of ids) {
      const file = path.join(dir, `${id}.prop.test.ts`);
      expect(readdirSync(dir)).toContain(`${id}.prop.test.ts`);
      void file;
    }
  });
});
