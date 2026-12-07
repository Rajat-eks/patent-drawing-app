"use client";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { FiUser } from "react-icons/fi";
import { ArticleItem } from "../../../../services/article/get-article.service";

interface CardProps {
  article: ArticleItem;
}

const stripHtmlToText = (html: string): string => {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
};

const getArticleDescription = (article: ArticleItem): string => {
  const raw = (
    article?.description ||
    article?.metaDescription ||
    article?.shortDescription ||
    article?.summary ||
    article?.excerpt ||
    (article?.html ? stripHtmlToText(article.html) : "")
  ).trim();

  if (!raw) return "";
  return raw.length > 160 ? `${raw.slice(0, 157).trimEnd()}...` : raw;
};

const Card: React.FC<CardProps> = ({ article }) => {
  const title = article?.articleHeading || article?.heading || "";
  const description = getArticleDescription(article);

  return (
    <Link
      href={`/blog/${article?.articleSlug}`}
      className="group flex flex-col h-full overflow-hidden rounded-xl border border-[#083B95]/25 bg-white shadow-sm hover:shadow-[0_12px_30px_rgba(8,_59,_149,_0.18)] hover:border-[#083B95] transition-all duration-200"
    >
      <div className="px-4 py-3 flex items-center gap-3 border-b border-gray-100">
        <span className="w-8 h-8 rounded-full border border-[#083B95]/40 bg-[#083B95]/5 flex items-center justify-center shrink-0">
          <FiUser size={16} color="#083B95" />
        </span>
        <div className="min-w-0">
          <h3 className="text-blue text-[13px] font-medium leading-tight">
            By Patdraw
          </h3>
          <h6 className="text-red text-[11px] font-medium mt-0.5">
            {article?.articleDate}
          </h6>
        </div>
      </div>

      <div className="relative w-full aspect-video overflow-hidden bg-gray-100">
        {article?.filePath ? (
          <Image
            src={article.filePath}
            alt={title || "Article thumbnail"}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
            No image
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <h2 className="text-[16px] leading-snug text-blue font-semibold line-clamp-2 group-hover:underline">
            {title}
          </h2>
          {description && (
            <p className="text-[13px] leading-relaxed text-gray-600 mt-2 line-clamp-3">
              {description}
            </p>
          )}
        </div>

        <span className="text-xs font-semibold text-blue inline-flex items-center gap-1 pt-1">
          Read more <span aria-hidden="true">→</span>
        </span>
      </div>
    </Link>
  );
};

export default Card;
