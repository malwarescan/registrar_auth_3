import Link from "next/link";
import { ANSWERS_PATH, answerPath } from "@/lib/answers/answers";
import { answersForPage } from "@/lib/answers/cross-links";

/** "Answers" block on a guide or blog post: server-rendered links to the /answers pages that link up to it or share its question. */
export function AnswersBlock({ path, className = "space-y-2" }: { path: string; className?: string }) {
  const answers = answersForPage(path);
  if (!answers.length) return null;
  return (
    <section className={className} aria-labelledby="answers-block">
      <h2 id="answers-block" className="text-xl font-bold text-[var(--on-surface)]">Answers</h2>
      <ul className="list-disc space-y-1 pl-6">
        {answers.map((a) => (
          <li key={a.slug}>
            <Link href={answerPath(a.slug)} className="font-medium text-[var(--theme-primary)] underline">
              {a.question}
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-sm">
        <Link href={ANSWERS_PATH} className="font-medium text-[var(--theme-primary)] underline">All answers</Link>
      </p>
    </section>
  );
}
