'use client';

import { ChevronDown } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { BrowsePostList, postCountLabel, type BlogListPost } from '../browse-posts/browse-posts';
import layoutStyles from '../blog-layout/blog-layout.module.css';
import styles from './post-archive.module.css';

const monthFormatter = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });

function monthLabel(month: string) {
  return monthFormatter.format(new Date(`${month}-01T00:00:00Z`));
}

function groupMonths(posts: BlogListPost[]) {
  const years = new Map<string, Set<string>>();
  for (const { date } of posts) {
    if (!date) {
      continue;
    }
    const month = date.slice(0, 7);
    const year = month.slice(0, 4);
    const months = years.get(year) ?? new Set<string>();
    months.add(month);
    years.set(year, months);
  }
  return Array.from(years, ([year, months]) => {
    return { year, months: [...months] };
  });
}

function MonthFilters({
  selected,
  onSelect,
  years,
  resultId,
}: {
  selected: string | null;
  onSelect: (month: string | null) => void;
  years: ReturnType<typeof groupMonths>;
  resultId: string;
}) {
  const groupId = useId();

  return (
    <div className={styles.months}>
      <button
        className="uppercase"
        type="button"
        aria-controls={resultId}
        aria-pressed={selected === null}
        onClick={() => {
          return onSelect(null);
        }}
      >
        All months
      </button>
      {years.map(({ year, months }, index) => {
        return (
          <details name={groupId} key={year} open={index === 0}>
            <summary>
              {year}
              <ChevronDown aria-hidden="true" />
            </summary>
            {months.map((month) => {
              return (
                <button
                  type="button"
                  aria-controls={resultId}
                  aria-pressed={selected === month}
                  onClick={() => {
                    return onSelect(month);
                  }}
                  key={month}
                >
                  {monthLabel(month)}
                </button>
              );
            })}
          </details>
        );
      })}
    </div>
  );
}

export function PostArchive({ posts }: { posts: BlogListPost[] }) {
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const mobileFilters = useRef<HTMLDetailsElement>(null);
  const mobileTrigger = useRef<HTMLElement>(null);
  const resultId = useId();
  const years = groupMonths(posts);
  const visiblePosts = selectedMonth
    ? posts.filter(({ date }) => {
        return date?.startsWith(selectedMonth);
      })
    : posts;

  function selectMobileMonth(month: string | null) {
    setSelectedMonth(month);
    if (mobileFilters.current) {
      mobileFilters.current.open = false;
    }
    mobileTrigger.current?.focus({ preventScroll: true });
  }

  return (
    <section id="posts" className={`${styles.archive} relative`} aria-labelledby="blog-posts-title">
      <div
        className={`${styles.title} flex flex-wrap items-baseline gap-x-3.5 gap-y-1 max-md:content-center`}
        data-blog-archive-title
      >
        <h2 id="blog-posts-title" className={`${layoutStyles.browseTitle} font-bold wrap-anywhere uppercase`}>
          All posts
        </h2>
        <p className={`${layoutStyles.browseCount} text-fd-muted-foreground`} role="status">
          {selectedMonth && `${monthLabel(selectedMonth)} · `}
          <span className="uppercase">{postCountLabel(visiblePosts.length)}</span>
        </p>
      </div>
      {years.length > 0 && (
        <details className={`${styles.mobile} md:hidden`} ref={mobileFilters}>
          <summary className="absolute top-0 right-0" ref={mobileTrigger}>
            Archive
            <ChevronDown aria-hidden="true" />
          </summary>
          <MonthFilters selected={selectedMonth} onSelect={selectMobileMonth} years={years} resultId={resultId} />
        </details>
      )}
      <div className={years.length > 0 ? `${styles.withFilter} md:grid md:items-start md:gap-x-8` : undefined}>
        {years.length > 0 && (
          <aside
            className="col-start-2 row-start-1 hidden border-l border-fd-border pl-5 md:block"
            aria-labelledby="blog-archive-title"
          >
            <h3
              id="blog-archive-title"
              className={`${styles.label} mb-2.5 font-bold text-fd-muted-foreground uppercase`}
            >
              Archive
            </h3>
            <MonthFilters selected={selectedMonth} onSelect={setSelectedMonth} years={years} resultId={resultId} />
          </aside>
        )}
        <div id={resultId} className="col-start-1 row-start-1 @container/blog-archive-results min-w-0">
          {visiblePosts.length > 0 ? (
            <BrowsePostList posts={visiblePosts} appearance="archive" />
          ) : (
            <p className={`${layoutStyles.browseEmpty} text-fd-muted-foreground`}>
              {selectedMonth ? 'No posts were published this month.' : 'Posts will appear here as they are published.'}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
