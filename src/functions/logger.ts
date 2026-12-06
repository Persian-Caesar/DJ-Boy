/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import clc from "cli-color";

type LogLevel = "S" | "E" | "W" | "I" | "D";

const levelColors: Record<LogLevel, string> = {
  S: "greenBright",
  E: "redBright",
  W: "yellowBright",
  I: "cyanBright",
  D: "magentaBright"
};

/**
 * Pretty console logger with colored prefixes.
 */
export function post(
  data: any,
  level: LogLevel = "I",
  color1?: string,
  color2?: string
): void {
  const prefixColor = (color1 || levelColors[level]) as keyof typeof clc;
  const textColor = (color2 || "white") as keyof typeof clc;

  const prefix = (clc as any)[prefixColor](`[${level}]〢┃  `);

  if (typeof data === "string") {
    console.log(
      prefix +
        data
          .split("\n")
          .map((line) => (clc as any)[textColor](line))
          .join(`\n${prefix}`)
    );
  } else if (typeof data === "object") {
    console.log(prefix + (clc as any)[textColor](JSON.stringify(data, null, 2)));
  } else {
    console.log(prefix + (clc as any)[textColor](String(data)));
  }
}

/**
 * Simple structured logger used during startup.
 */
export function logger(data: string): void {
  const logstring = `${clc.yellowBright(`[G]〢┃  ${clc.greenBright("Persian Caesar")}`)}${clc.magenta(" 〢 ")}`;
  console.log(
    logstring +
      data
        .split("\n")
        .map((d) => clc.green(d))
        .join(`\n${logstring}`)
  );
}
