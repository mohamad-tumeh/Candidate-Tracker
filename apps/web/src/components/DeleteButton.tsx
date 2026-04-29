import { Trash2 } from "lucide-react";
import { useState } from "react";

type DeleteButtonProps = {
  label: string;
  onConfirm: () => Promise<void>;
  pending: boolean;
};

export function DeleteButton({
  label,
  onConfirm,
  pending
}: DeleteButtonProps): JSX.Element {
  const [confirming, setConfirming] = useState(false);

  const handleClick = async (): Promise<void> => {
    if (!confirming) {
      setConfirming(true);
      return;
    }

    await onConfirm();
  };

  return (
    <button
      type="button"
      className={confirming ? "button button-danger" : "button button-secondary"}
      onClick={() => {
        void handleClick();
      }}
      disabled={pending}
    >
      <Trash2 size={16} aria-hidden="true" />
      <span>{pending ? "Deleting..." : confirming ? "Confirm delete" : label}</span>
    </button>
  );
}
