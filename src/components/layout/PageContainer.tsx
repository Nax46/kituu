import { cn } from "@/lib/utils";

interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "section" | "article";
}

/** Shared ecommerce content width — full bleed within viewport, minimal side gutters */
const PageContainer = ({ children, className, as: Tag = "div" }: PageContainerProps) => (
  <Tag className={cn("page-container w-full", className)}>{children}</Tag>
);

export default PageContainer;
