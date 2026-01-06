import * as React from "react"
import { cn } from "../../lib/utils"

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        data-uniq-id="f3a9ceec-ec43-435b-b155-5484ed94169d"
        className={cn(
          "flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props} />
    );
  }
)
Textarea.displayName = "Textarea"

export { Textarea }


export const sampleRender = () => {
  return (
    <div
      data-uniq-id="bbc4d741-4b88-4d36-9ba3-e754596353c4"
      className="p-8 max-w-md">
      <label
        data-uniq-id="8398f515-62eb-478d-a40e-ad92faad93a9"
        htmlFor="message"
        className="block text-sm font-medium mb-2">
        Project Description
      </label>
      <Textarea
        data-uniq-id="7f216f8a-6f64-40e6-844b-2a1a99c703c5"
        id="message"
        placeholder="Please provide a detailed description of the project requirements..."
        rows={5} />
    </div>
  );
};
