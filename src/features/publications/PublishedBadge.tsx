import { Badge } from "@/components/ui";

export function PublishedBadge({ published }: { published: boolean }) {
  return published ? (
    <Badge tone="success" dot>
      Saytda
    </Badge>
  ) : (
    <Badge tone="neutral" dot>
      Yashirin
    </Badge>
  );
}
