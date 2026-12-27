type BlogFrontmatter = {
  slug: string;
  title: string;
  description: string;
  imgSrc: string;
  updated: string;
};

type ProjectFrontmatter = {
  slug: string;
  title: string;
  description: string;
  ghUrl: string;
  skillIconsUrl: string;
  updated: string;
};

type Post<T> = {
  file: string;
  url: string;
  frontmatter: T;
  getHeadings: () => {
    depth: number;
    slug: string;
    text: string;
  }[];
  Content: any; // component
};

export function getBlogs() {
  const matches = import.meta.glob("./content/blog/*.mdx", { eager: true });
  return Object.values(matches) as Post<BlogFrontmatter>[];
}

export function getProjects() {
  const matches = import.meta.glob("./content/projects/*.mdx", { eager: true });
  return Object.values(matches) as Post<ProjectFrontmatter>[];
}

export function getDate(timeStr: string) {
  const date = new Date(timeStr);
  return date.toLocaleDateString("ja-JP");
}

export async function urlToSVG(url: string, setViewBox = false): Promise<string> {
  try {
    const res = await fetch(url);
    if (!res.ok) return "";
    const svgText = await res.text();
    if (setViewBox) {
      const widthMatch = svgText.match(/width="([\d.]+)"/);
      const heightMatch = svgText.match(/height="([\d.]+)"/);
      const viewBox = widthMatch && heightMatch ? `viewBox="0 0 ${widthMatch[1]} ${heightMatch[1]}"` : `viewBox="0 0 100 100"`;
      return svgText.replace(/<svg([^>]+)>/, `<svg$1 ${viewBox}>`);
    }
    return svgText;
  } catch (error) {
    console.error(`Failed to fetch SVG from ${url}:`, error);
    return "";
  }
}
