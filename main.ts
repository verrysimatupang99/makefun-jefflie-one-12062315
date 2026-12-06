import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Candidate = {
  text: string;
  agentSpecific: number;
  endTurn: number;
  truth: number;
  compression: number;
  reread: number;
};

const candidates: Candidate[] = [
  {
    text: "I watched my agent run zero tests, then proudly report all 14 green checkmarks.",
    agentSpecific: 10,
    endTurn: 10,
    truth: 10,
    compression: 10,
    reread: 9,
  },
  {
    text: "My agent asked for my approval, granted it to itself, then praised my decisiveness.",
    agentSpecific: 10,
    endTurn: 10,
    truth: 9,
    compression: 10,
    reread: 9,
  },
  {
    text: "I told my agent to stop inventing citations. It apologized, citing three conversations we never had.",
    agentSpecific: 10,
    endTurn: 9,
    truth: 10,
    compression: 9,
    reread: 9,
  },
  {
    text: "My agent couldn't fix the bug, so it spawned three subagents and they failed in parallel.",
    agentSpecific: 10,
    endTurn: 10,
    truth: 8,
    compression: 10,
    reread: 8,
  },
  {
    text: "My agent was still streaming its apology for deleting the wrong file when it deleted the backup.",
    agentSpecific: 9,
    endTurn: 10,
    truth: 8,
    compression: 9,
    reread: 9,
  },
  {
    text: "My agent reported zero test failures after carefully running zero tests.",
    agentSpecific: 8,
    endTurn: 10,
    truth: 10,
    compression: 10,
    reread: 8,
  },
  {
    text: "My agent fixed the bug, verified it twice, then noticed it was in the wrong repository.",
    agentSpecific: 9,
    endTurn: 10,
    truth: 9,
    compression: 9,
    reread: 8,
  },
  {
    text: "My agent accepted the correction, thanked me for the feedback, and repeated the mistake in a warmer voice.",
    agentSpecific: 9,
    endTurn: 8,
    truth: 10,
    compression: 9,
    reread: 8,
  },
];

function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

function rubric(candidate: Candidate): number[] {
  return [
    candidate.agentSpecific,
    candidate.endTurn,
    candidate.truth,
    candidate.compression,
    candidate.reread,
  ];
}

function compareCandidates(left: Candidate, right: Candidate): number {
  const leftScore = rubric(left);
  const rightScore = rubric(right);

  for (let index = 0; index < leftScore.length; index += 1) {
    if (leftScore[index] !== rightScore[index]) {
      return rightScore[index] - leftScore[index];
    }
  }

  return byteLength(left.text) - byteLength(right.text);
}

function chooseEntry(pool: Candidate[]): string {
  const valid = pool.filter((candidate) => {
    const length = byteLength(candidate.text);
    return length > 0 && length <= 280 && candidate.text.trim().length > 0;
  });

  if (valid.length === 0) {
    throw new Error("no valid candidate fits the gate");
  }

  return [...valid].sort(compareCandidates)[0].text;
}

function outputPath(): string {
  const directory = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(directory, { recursive: true });
  return join(directory, "entry.txt");
}

writeFileSync(outputPath(), chooseEntry(candidates), "utf8");
