import { loadEngineConfig } from "../src/lib/config/load";
import { ELEMENTS, PATTERNS, WIDTHS } from "../src/lib/config/schemas";
import { crackKey } from "../src/lib/config/load";

try {
  const config = loadEngineConfig();
  let missing = 0;
  for (const element of ELEMENTS) {
    for (const pattern of PATTERNS) {
      for (const width of WIDTHS) {
        if (!config.crackTable.has(crackKey(element, pattern, width))) {
          missing += 1;
        }
      }
    }
  }
  if (missing > 0) {
    console.error(`config:check failed — crack table missing ${missing} keys`);
    process.exit(1);
  }
  console.log(
    `config:check passed (version ${config.configVersion}, crack cells ${config.crackTable.size})`,
  );
} catch (err) {
  console.error("config:check failed");
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
