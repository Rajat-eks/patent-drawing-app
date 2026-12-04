"use client";
import React, { useEffect, useState } from "react";
import Card from "./Card";
import ArticleBanner from "../../assets/img/article/article-banner.png";
import {
  ArticleItem,
  GetAllArticle,
  parseArticlesResponse,
} from "../../../services/article/get-article.service";
import Image from "next/image";

interface IndexProps {
  // define props here
}

const ARTICLES_PER_PAGE = 10;

const Article: React.FC<IndexProps> = () => {
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number | undefined>(undefined);
  const [hasNextPage, setHasNextPage] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await GetAllArticle(page, ARTICLES_PER_PAGE);
        if (isCancelled) return;
        const parsed = parseArticlesResponse(response, page, ARTICLES_PER_PAGE);
        setArticles(parsed.articles);
        setTotalPages(parsed.totalPages);
        setHasNextPage(parsed.hasNextPage);
      } catch (err) {
        if (isCancelled) return;
        console.error("Error when fetch Articles:", err);
        setError("Failed to load articles. Please try again later.");
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      isCancelled = true;
    };
  }, [page]);

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage === page) return;
    if (totalPages !== undefined && nextPage > totalPages) return;
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const showPagination =
    page > 1 || hasNextPage || (totalPages !== undefined && totalPages > 1);

  const pageNumbers = (() => {
    if (totalPages === undefined || totalPages <= 1) return [];
    const maxButtons = 5;
    let start = Math.max(1, page - Math.floor(maxButtons / 2));
    const end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    const pages: number[] = [];
    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }
    return pages;
  })();

  return (
    <section>
      <section>
        <div className="h-[40vh] w-full relative">
          <Image
            src={ArticleBanner}
            alt="ArticleBanner"
            className="w-full"
            fill
            priority
          />
        </div>
        <div className="absolute top-60 left-20 text-3xl font-bold text-white flex items-center justify-between">
          <h1>Articles/ Blogs</h1>
        </div>
      </section>
      {loading && <div className="p-10 text-blue text-2xl">Loading...</div>}
      {!loading && error && (
        <div className="p-10 text-red text-lg">{error}</div>
      )}
      {!loading && !error && articles.length === 0 && (
        <div className="p-10 text-gray-600 text-lg">No articles found.</div>
      )}
      {!loading && !error && articles.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 p-10">
          {articles.map((article, index) => (
            <Card
              key={article.articleId ?? article.articleSlug ?? index}
              article={article}
            />
          ))}
        </section>
      )}
      {!error && showPagination && (
        <nav
          aria-label="Articles pagination"
          className="flex flex-wrap items-center justify-center gap-2 pb-12 px-10"
        >
          <button
            type="button"
            onClick={() => handlePageChange(page - 1)}
            disabled={page <= 1 || loading}
            className="px-4 py-2 rounded border border-[#083B95] text-blue font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#083B95] hover:text-white transition-colors"
          >
            Previous
          </button>

          {pageNumbers.length > 0 ? (
            pageNumbers.map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                onClick={() => handlePageChange(pageNumber)}
                disabled={loading}
                aria-current={pageNumber === page ? "page" : undefined}
                className={`px-3.5 py-2 rounded border border-[#083B95] font-medium transition-colors ${
                  pageNumber === page
                    ? "bg-[#083B95] text-white"
                    : "text-blue hover:bg-[#083B95]/10"
                }`}
              >
                {pageNumber}
              </button>
            ))
          ) : (
            <span className="px-3 py-2 text-blue font-medium">
              Page {page}
            </span>
          )}

          <button
            type="button"
            onClick={() => handlePageChange(page + 1)}
            disabled={!hasNextPage || loading}
            className="px-4 py-2 rounded border border-[#083B95] text-blue font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#083B95] hover:text-white transition-colors"
          >
            Next
          </button>
        </nav>
      )}
    </section>
  );
};

export default Article;
