export type CanvasCourse = {
  id: number;
  course_code?: string | null;
  name?: string | null;
  workflow_state?: string | null;
  enrollment_term_id?: number | null;
  term?: { name?: string | null } | null;
};

export type CanvasUser = {
  id: number;
  name?: string | null;
  sortable_name?: string | null;
  email?: string | null;
  login_id?: string | null;
  enrollments?: Array<{ type?: string | null; role?: string | null; enrollment_state?: string | null }>;
};

export type CanvasEnrollment = {
  id: number;
  course_id: number;
  user_id: number;
  type?: string | null;
  role?: string | null;
  enrollment_state?: string | null;
  user?: CanvasUser | null;
};

type CanvasErrorStatus = 401 | 403 | 404 | 429 | 500;

const friendlyErrors: Record<CanvasErrorStatus, string> = {
  401: "Canvas rejected the access token. Check CANVAS_ACCESS_TOKEN.",
  403: "Canvas credentials do not have permission for this resource.",
  404: "Canvas resource was not found.",
  429: "Canvas rate limit reached. Try again later.",
  500: "Canvas returned a server error. Try again later."
};

export class CanvasApiClient {
  private readonly baseUrl: string;
  private readonly accessToken: string;

  constructor(baseUrl: string, accessToken: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.accessToken = accessToken;
  }

  async request<T>(path: string, options: RequestInit = {}): Promise<{ data: T; headers: Headers }> {
    const url = this.toUrl(path);
    const headers = new Headers(options.headers);
    headers.set("Authorization", `Bearer ${this.accessToken}`);
    headers.set("Accept", "application/json");

    const response = await fetch(url, {
      ...options,
      headers
    });

    if (!response.ok) {
      throw new Error(await this.toFriendlyError(response));
    }

    const data = (await response.json()) as T;

    return { data, headers: response.headers };
  }

  async getAllPages<T>(path: string): Promise<T[]> {
    const results: T[] = [];
    let nextPathOrUrl: string | null = this.withPerPage(path);

    while (nextPathOrUrl) {
      const { data, headers } = await this.request<T[]>(nextPathOrUrl);
      results.push(...data);
      nextPathOrUrl = this.getNextLink(headers.get("link"));
    }

    return results;
  }

  getCourses() {
    return this.getAllPages<CanvasCourse>("/api/v1/courses?include[]=term&state[]=available&state[]=completed&state[]=unpublished");
  }

  getCourseUsers(courseId: string | number) {
    return this.getAllPages<CanvasUser>(`/api/v1/courses/${courseId}/users?include[]=enrollments`);
  }

  getCourseEnrollments(courseId: string | number) {
    return this.getAllPages<CanvasEnrollment>(`/api/v1/courses/${courseId}/enrollments?include[]=user`);
  }

  private toUrl(pathOrUrl: string) {
    if (/^https?:\/\//i.test(pathOrUrl)) {
      return pathOrUrl;
    }

    const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
    return `${this.baseUrl}${path}`;
  }

  private withPerPage(pathOrUrl: string) {
    const url = new URL(this.toUrl(pathOrUrl));

    if (!url.searchParams.has("per_page")) {
      url.searchParams.set("per_page", "100");
    }

    return url.toString();
  }

  private getNextLink(linkHeader: string | null) {
    if (!linkHeader) {
      return null;
    }

    const nextPart = linkHeader
      .split(",")
      .map((part) => part.trim())
      .find((part) => /rel="next"/.test(part));

    if (!nextPart) {
      return null;
    }

    const match = nextPart.match(/<([^>]+)>/);
    return match?.[1] ?? null;
  }

  private async toFriendlyError(response: Response) {
    const status = response.status as CanvasErrorStatus;
    const friendly = friendlyErrors[status] ?? `Canvas API request failed with status ${response.status}.`;

    let detail = "";
    try {
      const body = (await response.json()) as { message?: string; errors?: unknown };
      if (typeof body.message === "string") {
        detail = ` ${body.message}`;
      }
    } catch {
      // Ignore malformed Canvas error bodies.
    }

    return `${friendly}${detail}`.trim();
  }
}
