'use client';

import { Article } from "@/app/types/types";
import { FcKindle } from "react-icons/fc";
import ArticleCard from "../article-card/article-card";
import { useEffect, useRef } from "react";
import useSWRInfinite from "swr/infinite";
import ArticleCardLoader from "@/app/components/article-card-loader/article-card-loader";
import { ScrollReveal, StaggerGroup, StaggerItem } from "@/app/components/motion/scroll-reveal";

const PAGE_SIZE = 10;

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function EditorialList() {
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const getKey = (pageIndex: number, previousPageData: any) => {
    if (
      previousPageData &&
      previousPageData.data.articles.length === 0
    ) {
      return null;
    }

    return `https://api.blacvolta.com/api/news?status=published&limit=${PAGE_SIZE}&page=${pageIndex + 1}`;
  };

  const {
    data,
    size,
    setSize,
    isLoading,
    isValidating,
  } = useSWRInfinite(getKey, fetcher);

  const articles: Article[] =
    data?.flatMap(page => page.data.articles) ?? [];

  // Intersection Observer
  useEffect(() => {
    if (!loadMoreRef.current) return;

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && !isValidating) {
          setSize(size + 1);
        }
      },
      { rootMargin: "200px" } // prefetch earlier
    );

    observer.observe(loadMoreRef.current);

    return () => observer.disconnect();
  }, [setSize, size, isValidating]);

  if (isLoading) return <ArticleCardLoader size={6} />;

  return (
    <div className="px-4 md:px-14">
      {/* <CtaButton
        href="uploadeditorial"
        className="mt-12 mx-auto"
        label="CLICK HERE TO PUBLISH AN EDITORIAL"
      /> */}

      {articles.length === 0 ? (
        <ScrollReveal variant="rise" className="py-12">
          <div className="text-white text-[18px] font-kamerik flex justify-center items-center gap-x-4">
            There are no editorials <FcKindle size={40} />
          </div>
        </ScrollReveal>
      ) : (
        <StaggerGroup staggerDelay={0.08} className="justify-center md:items-start items-center grid grid-cols-1 max-w-full md:grid md:grid-cols-[repeat(auto-fit,400px)] py-12 gap-14">
          {articles.map(article => (
            <StaggerItem key={article.id} variant="cinematic">
              <ArticleCard article={article} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      )}
      {/* Infinite scroll trigger */}
      <div ref={loadMoreRef} className="h-12 flex justify-center">
        {isValidating && <ArticleCardLoader size={6} />}
      </div>
    </div>
  );
}
