'use client'
import React, { useEffect, useState } from "react";
import {
  ArticleItem,
  GetAllArticle,
  parseArticlesResponse,
} from "../../../../../services/article/get-article.service";
import Link from "next/link";

interface IndexProps {
  // define props here
}

const Interested: React.FC<IndexProps> = (props) => {
  const [articles, setArticles] = useState<ArticleItem[]>([]);

  useEffect(() => {
    let isCancelled = false;
    (async () => {
      try {
        const response = await GetAllArticle(1, 10);
        if (isCancelled) return;
        const parsed = parseArticlesResponse(response, 1, 10);
        setArticles(parsed.articles);
      } catch (error) {
        if (!isCancelled) {
          console.error("Error when fetch Articles:", error);
        }
      }
    })();

    return () => {
      isCancelled = true;
    };
  }, []);
  return (
    <main>
      <div className="flex flex-col items-start bg-[#F5F7FC] p-2 border-[1px]">
        <h3 className="text-xl text-center p-2 border-b-[1px] w-full">
          You might be interested in
        </h3>

        <hr />

        <ul className="p-2 flex flex-col space-y-2">
          {articles?.filter((_,index)=>index<=5)?.map((article: {articleSlug: string, articleHeading: string, articleDate: string},index:number) => (
            <Link key={index} href={`/blog/${article.articleSlug}`}>
              <li className="flex flex-col  bg-white p-3 space-y-1 hover:bg-blue-100 transition-all duration-200">
                <p className="text-[15px]">{article?.articleHeading}</p>
                <span className="text-gray-500 text-[13px]">
                  {article?.articleDate}
                </span>
              </li>
            </Link>
          ))}
        </ul>
      </div>
    </main>
  );
};

export default Interested;
