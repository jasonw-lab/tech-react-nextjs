import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

type FavoriteButtonProps = {
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
};

export function FavoriteButton({ active = false, disabled = true, onClick }: FavoriteButtonProps) {
  return (
    <Button
      type="button"
      variant={active ? "default" : "outline"}
      size="icon"
      disabled={disabled}
      onClick={onClick}
      aria-label={active ? "お気に入り解除" : "お気に入り追加"}
      data-testid="favorite-button"
    >
      <Heart className="h-4 w-4" fill={active ? "currentColor" : "none"} aria-hidden="true" />
    </Button>
  );
}
