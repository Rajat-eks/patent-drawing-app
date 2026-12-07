import axiosObject from "../config.service";

export interface ArticleItem {
  _id?: string;
  articleSlug: string;
  articleHeading: string;
  heading?: string;
  articleId?: number;
  articleDate: string;
  filePath: string;
  html?: string;
  description?: string;
  metaDescription?: string;
  shortDescription?: string;
  summary?: string;
  excerpt?: string;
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

const asRecord = (value: unknown): Record<string, unknown> | undefined => {
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return undefined;
};

/**
 * Normalizes paginated article API payloads across array or nested pagination shapes.
 */
export const parseArticlesResponse = (
  payload: unknown,
  fallbackPage: number = 1,
  fallbackLimit: number = 10
): ParsedArticlesResponse => {
  const root = asRecord(payload);
  const nestedData = asRecord(root?.data);

  const articles = getFirstArray(
    root?.data,
    nestedData?.articles,
    nestedData?.items,
    nestedData?.rows,
    nestedData?.results,
    nestedData?.data,
    root?.articles,
    root?.items,
    payload
  );

  const meta =
    asRecord(root?.pagination) ??
    asRecord(root?.meta) ??
    asRecord(nestedData?.pagination) ??
    asRecord(nestedData?.meta) ??
    nestedData ??
    root;

  const page =
    getFirstNumber(meta?.page, meta?.currentPage, root?.page) ?? fallbackPage;
  const limit =
    getFirstNumber(meta?.limit, meta?.perPage, root?.limit) ?? fallbackLimit;
  const total = getFirstNumber(
    meta?.total,
    meta?.totalCount,
    meta?.totalItems,
    meta?.count,
    root?.total,
    root?.totalCount
  );
  const explicitTotalPages = getFirstNumber(
    meta?.totalPages,
    meta?.pages,
    root?.totalPages
  );
  const totalPages =
    explicitTotalPages ??
    (total !== undefined && limit > 0
      ? Math.max(1, Math.ceil(total / limit))
      : undefined);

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
