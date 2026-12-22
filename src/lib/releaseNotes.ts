import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeStringify from "rehype-stringify";

const notesDirectory = path.join(process.cwd(), "content/release-notes");

// GitHub release notes treat single newlines as line breaks
function remarkLineBreaks() {
  const walk = (node: any) => {
    if (!node.children) return;
    node.children = node.children.flatMap((child: any) => {
      if (child.type !== "text") {
        walk(child);
        return child;
      }
      return child.value
        .split("\n")
        .flatMap((value: string, i: number) =>
          i ? [{ type: "break" }, { type: "text", value }] : [{ type: "text", value }]
        );
    });
  };
  return walk;
}

function rehypeVideoControls() {
  const walk = (node: any) => {
    if (node.tagName === "video") {
      Object.assign(node.properties, { controls: true, playsInline: true, preload: "metadata" });
    }
    node.children?.forEach(walk);
  };
  return walk;
}

export type AppTag = "airsync" | "essentials" | "medrop" | "canvas" | "tasks" | "blog" | "daily" | "draft" | "overcast";

export interface ReleaseNote {
  slug: string;
  title: string;
  description: string;
  app: AppTag;
  version: string;
  date: string;
  link: string;
  contentHtml: string;
}

export async function getAllReleaseNotes(): Promise<ReleaseNote[]> {
  if (!fs.existsSync(notesDirectory)) {
    return [];
  }

  const fileNames = fs.readdirSync(notesDirectory).filter((f) =>
    f.endsWith(".md")
  );

  const allNotes = await Promise.all(
    fileNames.map(async (fileName) => {
      const fullPath = path.join(notesDirectory, fileName);
      const fileContents = fs.readFileSync(fullPath, "utf8");
      const { data, content } = matter(fileContents);

      // Process markdown to HTML supporting raw HTML tags and GFM features
      const processedContent = await remark()
        .use(remarkGfm)
        .use(remarkLineBreaks)
        .use(remarkRehype, { allowDangerousHtml: true })
        .use(rehypeRaw)
        .use(rehypeVideoControls)
        .use(rehypeStringify)
        .process(content);
      
      const contentHtml = processedContent.toString();

      return {
        slug: fileName.replace(/\.md$/, ""),
        ...data,
        contentHtml,
      } as ReleaseNote;
    })
  );

  return allNotes.sort((a, b) => (a.date < b.date ? 1 : -1));
}
