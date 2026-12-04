import axiosObject from "../config.service";

export interface ArticleItem {
  articleSlug: string;
  articleHeading: string;
  heading: string;
  articleId: number;
  articleDate: string;
  filePath: string;
  html: string;
}

export interface ParsedArticlesResponse {
  articles: ArticleItem[];
  page: number;
  limit: number;
  total?: number;
  totalPages?: number;
  hasNextPage: boolean;
}

const getFirstArray = (...candidates: unknown[]): ArticleItem[] => {
  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate as ArticleItem[];
    }
  }
  return [];
};

const getFirstNumber = (...candidates: unknown[]): number | undefined => {
  for (const candidate of candidates) {
    if (typeof candidate === "number" && Number.isFinite(candidate)) {
      return candidate;
    }
    if (typeof candidate === "string" && candidate.trim() !== "") {
      const parsed = Number(candidate);
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }
  return undefined;
};

/**
 * Normalizes paginated article API payloads across array or nested pagination shapes.
 */
export const parseArticlesResponse = (
  payload: any,
  fallbackPage: number = 1,
  fallbackLimit: number = 10
): ParsedArticlesResponse => {
  const articles = getFirstArray(
    payload?.data,
    payload?.data?.articles,
    payload?.data?.items,
    payload?.data?.rows,
    payload?.data?.results,
    payload?.data?.data,
    payload?.articles,
    payload?.items,
    payload
  );

  const nestedData =
    payload?.data && !Array.isArray(payload.data) && typeof payload.data === "object"
      ? payload.data
      : undefined;
  const meta =
    payload?.pagination ??
    payload?.meta ??
    nestedData?.pagination ??
    nestedData?.meta ??
    nestedData ??
    payload;

  const page = getFirstNumber(meta?.page, meta?.currentPage, payload?.page) ?? fallbackPage;
  const limit = getFirstNumber(meta?.limit, meta?.perPage, payload?.limit) ?? fallbackLimit;
  const total = getFirstNumber(
    meta?.total,
    meta?.totalCount,
    meta?.totalItems,
    meta?.count,
    payload?.total,
    payload?.totalCount
  );
  const explicitTotalPages = getFirstNumber(
    meta?.totalPages,
    meta?.pages,
    payload?.totalPages
  );
  const totalPages =
    explicitTotalPages ??
    (total !== undefined && limit > 0 ? Math.max(1, Math.ceil(total / limit)) : undefined);

  const hasNextPage =
    typeof meta?.hasNextPage === "boolean"
      ? meta.hasNextPage
      : totalPages !== undefined
      ? page < totalPages
      : articles.length >= limit;

  return {
    articles,
    page,
    limit,
    total,
    totalPages,
    hasNextPage,
  };
};

export const GetAllArticle = async (page: number = 1, limit: number = 10) => {
  try {
    const uri: string = `article/get-all?page=${page}&limit=${limit}`;
    const response = await axiosObject.get(uri);
    if (response.status === 200) {
      return response.data;
    }
  } catch (error) {
    return Promise.reject(error);
  }
};
