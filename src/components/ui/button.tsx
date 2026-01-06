import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../../lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline: "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        data-uniq-id="131a41ae-4715-46f3-b98a-3ffff0dde120"
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props} />
    );
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }


export const sampleRender = () => {
  return (
    <div
      data-uniq-id="9e5f8c88-cd46-44e8-9a50-45a0f665995a"
      className="flex flex-wrap gap-4 p-8">
      <div
        data-uniq-id="c813c426-2097-4178-9014-465fe4cb501a"
        className="flex flex-col gap-2">
        <span
          data-uniq-id="2550b7a1-0e8a-4661-9094-9e87243a36c4"
          className="text-sm font-medium text-muted-foreground">Default Button</span>
        <Button data-uniq-id="05ed64fd-3276-434b-8d87-0887161629fe">Save Changes</Button>
      </div>
      <div
        data-uniq-id="c9dabf3b-836a-417a-881f-f23592330390"
        className="flex flex-col gap-2">
        <span
          data-uniq-id="30ba5d2d-b57f-4bf8-a38b-078fc1bdd558"
          className="text-sm font-medium text-muted-foreground">Destructive Action</span>
        <Button data-uniq-id="f054ca63-6495-4d07-bd01-1a89af7d300a" variant="destructive">Delete Account</Button>
      </div>
      <div
        data-uniq-id="fed987fd-d9db-49ea-9953-b54269a93291"
        className="flex flex-col gap-2">
        <span
          data-uniq-id="20650440-2b29-4195-9109-ac0c58be4856"
          className="text-sm font-medium text-muted-foreground">Secondary</span>
        <Button data-uniq-id="2d8bedcf-adaf-49da-ae16-93e5aba94ebc" variant="secondary">Cancel</Button>
      </div>
      <div
        data-uniq-id="9176fb33-11a1-49ad-a25f-84faeb873849"
        className="flex flex-col gap-2">
        <span
          data-uniq-id="8d912d08-1305-4c9e-b00e-fa75abe49364"
          className="text-sm font-medium text-muted-foreground">Outline</span>
        <Button data-uniq-id="404cfcbf-1275-4319-8c67-779c4a4a771b" variant="outline">Edit Profile</Button>
      </div>
      <div
        data-uniq-id="fcc41a0e-75a2-481e-b755-271a312a6420"
        className="flex flex-col gap-2">
        <span
          data-uniq-id="d89cda3f-7bda-4512-9219-857fc063492b"
          className="text-sm font-medium text-muted-foreground">Ghost</span>
        <Button data-uniq-id="06e58f33-0d88-44c6-932f-a26d5a6dafd9" variant="ghost">Show More</Button>
      </div>
      <div
        data-uniq-id="04b85704-a5f7-4d04-ae3b-e8d8b71335a7"
        className="flex flex-col gap-2">
        <span
          data-uniq-id="996f65bc-ba5e-4072-a01d-a8febf9e0776"
          className="text-sm font-medium text-muted-foreground">Link</span>
        <Button data-uniq-id="305d69d7-bf1b-48f8-848f-e9a450076e7e" variant="link">View Documentation</Button>
      </div>
      <div
        data-uniq-id="920905b9-0a88-44b0-a0b2-835c13cbf8a7"
        className="flex flex-col gap-2">
        <span
          data-uniq-id="3eae546a-47bd-4c85-b3ed-66d5d12d4ae9"
          className="text-sm font-medium text-muted-foreground">With Icon</span>
        <Button
          data-uniq-id="0cfb4625-a6e3-4a8a-934b-75e355d1f151"
          variant="default"
          size="icon">
          <svg
            data-uniq-id="3102c583-49f3-48ec-838a-20731231ffbc"
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round">
            <path data-uniq-id="343b5e55-6edc-4763-971c-410af404af7c" d="M5 12h14" />
            <path data-uniq-id="8f8f8a4a-0082-4574-8ccb-350bd0fa37aa" d="m12 5 7 7-7 7" />
          </svg>
        </Button>
      </div>
      <div
        data-uniq-id="fa28dba3-abf8-4579-818a-ecd93023bb09"
        className="flex flex-col gap-2">
        <span
          data-uniq-id="9391b630-c80b-4d2c-8bb3-5ce6cda5bd8b"
          className="text-sm font-medium text-muted-foreground">Disabled State</span>
        <Button data-uniq-id="73c8f666-59ae-4511-b4fa-4ce5440fc472" disabled>Processing...</Button>
      </div>
    </div>
  );
};
